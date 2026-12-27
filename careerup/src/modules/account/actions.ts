"use server";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db } from "@/db";
import { users } from "@/db/schema";
import { invalid, textValues, type ActionState } from "@/lib/action-state";
import { hashPassword, verifyPassword } from "@/modules/auth/password";
import { allowAttempt } from "@/modules/auth/rate-limit";
import { passwordField } from "@/modules/auth/schema";
import { createSession, destroyAllSessions, destroySession, requireUser } from "@/modules/auth/session";
import { stripe } from "@/modules/billing/stripe";

const ENDED = ["canceled", "incomplete_expired"];

const profileSchema = z.object({
  name: z.string().trim().min(2, "Indica o teu nome.").max(100, "Nome demasiado longo."),
  targetRole: z.string().trim().max(120, "Máximo de 120 caracteres."),
});

async function checkPassword(userId: string, password: string): Promise<string | null> {
  if (!(await allowAttempt(`password:${userId}`, 10, 900))) return "Demasiadas tentativas. Espera alguns minutos.";
  const [row] = await db.select({ hash: users.passwordHash }).from(users).where(eq(users.id, userId));
  return row && (await verifyPassword(password, row.hash)) ? null : "A palavra-passe não está correta.";
}

export async function updateProfile(_prev: ActionState, form: FormData): Promise<ActionState> {
  const user = await requireUser();
  const values = textValues(form, "name", "targetRole");
  const parsed = profileSchema.safeParse(values);
  if (!parsed.success) return invalid(parsed.error, values);
  await db
    .update(users)
    .set({ name: parsed.data.name, targetRole: parsed.data.targetRole || null })
    .where(eq(users.id, user.id));
  revalidatePath("/", "layout");
  return { ok: true, message: "Alterações guardadas.", values };
}

export async function changePassword(_prev: ActionState, form: FormData): Promise<ActionState> {
  const user = await requireUser();
  const next = passwordField.safeParse(form.get("newPassword"));
  if (!next.success) return { errors: { newPassword: next.error.issues[0]!.message } };
  const wrong = await checkPassword(user.id, String(form.get("currentPassword") ?? ""));
  if (wrong) return { errors: { currentPassword: wrong } };
  await db.update(users).set({ passwordHash: await hashPassword(next.data) }).where(eq(users.id, user.id));
  await destroyAllSessions(user.id);
  await createSession(user.id);
  return { ok: true, message: "Palavra-passe alterada. As outras sessões foram terminadas." };
}

export async function deleteAccount(_prev: ActionState, form: FormData): Promise<ActionState> {
  const user = await requireUser();
  const wrong = await checkPassword(user.id, String(form.get("password") ?? ""));
  if (wrong) return { errors: { password: wrong } };

  // Também "unpaid" ou "incomplete": tudo o que ainda possa vir a gerar uma cobrança.
  if (user.subscription && !ENDED.includes(user.subscription.status)) {
    try {
      await stripe().subscriptions.cancel(user.subscription.stripeSubscriptionId);
    } catch (error) {
      console.error("[conta] Falha ao cancelar a subscrição:", error);
      return {
        message: "Não foi possível cancelar a tua subscrição, por isso a conta não foi eliminada. Tenta de novo dentro de momentos.",
      };
    }
  }
  await destroySession();
  await db.delete(users).where(eq(users.id, user.id));
  redirect("/?conta=eliminada");
}
