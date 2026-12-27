"use server";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/db";
import { adminActions, users } from "@/db/schema";
import type { ActionState } from "@/lib/action-state";
import { destroyAllSessions, requireAdmin } from "@/modules/auth/session";

async function record(adminId: string, targetUserId: string, action: string, detail: Record<string, unknown> = {}) {
  await db.insert(adminActions).values({ adminId, targetUserId, action, detail });
  revalidatePath("/admin", "layout");
}

export async function setSuspended(userId: string, suspended: boolean): Promise<ActionState> {
  const admin = await requireAdmin();
  if (userId === admin.id) return { message: "Não podes suspender a tua própria conta." };
  await db.update(users).set({ suspendedAt: suspended ? new Date() : null }).where(eq(users.id, userId));
  if (suspended) await destroyAllSessions(userId);
  await record(admin.id, userId, suspended ? "suspend" : "unsuspend");
  return { ok: true };
}

const grantSchema = z.object({ plan: z.enum(["premium", "pro"]), days: z.coerce.number().int().min(1).max(366) });

export async function grantPlan(userId: string, _prev: ActionState, form: FormData): Promise<ActionState> {
  const admin = await requireAdmin();
  const parsed = grantSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { message: "Escolhe um plano e entre 1 e 366 dias." };
  const { plan, days } = parsed.data;
  await db
    .update(users)
    .set({ grantedPlan: plan, grantedUntil: new Date(Date.now() + days * 86_400_000) })
    .where(eq(users.id, userId));
  await record(admin.id, userId, "grant_plan", { plan, days });
  return { ok: true, message: "Acesso atribuído." };
}

export async function revokePlan(userId: string): Promise<ActionState> {
  const admin = await requireAdmin();
  await db.update(users).set({ grantedPlan: null, grantedUntil: null }).where(eq(users.id, userId));
  await record(admin.id, userId, "revoke_plan");
  return { ok: true };
}
