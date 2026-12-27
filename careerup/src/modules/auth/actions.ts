"use server";
import { eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { env, features } from "@/config/env";
import { db } from "@/db";
import { users } from "@/db/schema";
import { invalid, textValues, type ActionState } from "@/lib/action-state";
import { sendPasswordResetEmail, sendVerificationEmail } from "@/modules/email/messages";
import { hashPassword, verifyPassword, wastePasswordCheck } from "./password";
import { allowAttempt, clientIp } from "./rate-limit";
import { emailField, loginSchema, passwordField, registerSchema } from "./schema";
import { createSession, destroyAllSessions, destroySession, requireUser } from "./session";
import { consumeToken, issueToken } from "./tokens";

const TOO_MANY = "Demasiadas tentativas. Espera alguns minutos e tenta de novo.";

async function mailVerification(user: { id: string; name: string; email: string }) {
  const token = await issueToken(user.id, "verify_email");
  return sendVerificationEmail(user, `${env().APP_URL}/verificar-email?token=${token}`);
}

export async function register(_prev: ActionState, form: FormData): Promise<ActionState> {
  const values = textValues(form, "name", "email");
  const parsed = registerSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return invalid(parsed.error, values);
  if (!(await allowAttempt(`register:${await clientIp()}`, 10, 3600))) return { message: TOO_MANY, values };

  const { name, email, password } = parsed.data;
  const [user] = await db
    .insert(users)
    .values({ name, email, passwordHash: await hashPassword(password) })
    .onConflictDoNothing({ target: users.email })
    .returning();
  if (!user) return { errors: { email: "Já existe uma conta com este email." }, values };

  await mailVerification(user);
  await createSession(user.id);
  redirect("/painel");
}

export async function login(_prev: ActionState, form: FormData): Promise<ActionState> {
  const values = textValues(form, "email");
  const parsed = loginSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return invalid(parsed.error, values);
  const { email, password } = parsed.data;

  const byIp = await allowAttempt(`login-ip:${await clientIp()}`, 30, 900);
  const byEmail = await allowAttempt(`login-email:${email}`, 10, 900);
  if (!byIp || !byEmail) return { message: TOO_MANY, values };

  const [user] = await db.select().from(users).where(eq(users.email, email));
  if (!user) {
    await wastePasswordCheck(password);
    return { message: "Email ou palavra-passe incorretos.", values };
  }
  if (!(await verifyPassword(password, user.passwordHash))) {
    return { message: "Email ou palavra-passe incorretos.", values };
  }
  if (user.suspendedAt) return { message: "Esta conta está suspensa. Contacta o apoio ao cliente.", values };

  await createSession(user.id);
  redirect("/painel");
}

export async function logout() {
  await destroySession();
  redirect("/");
}

export async function requestPasswordReset(_prev: ActionState, form: FormData): Promise<ActionState> {
  const values = textValues(form, "email");
  if (!features.emailUsable()) {
    return { message: "A recuperação por email está temporariamente indisponível. Usa os contactos no fundo da página inicial.", values };
  }
  const parsed = emailField.safeParse(form.get("email"));
  if (!parsed.success) return { errors: { email: "Indica um email válido." }, values };
  const email = parsed.data;
  const byIp = await allowAttempt(`reset-ip:${await clientIp()}`, 10, 3600);
  const byEmail = await allowAttempt(`reset-email:${email}`, 3, 3600);
  if (!byIp || !byEmail) return { message: TOO_MANY, values };

  const [user] = await db.select().from(users).where(eq(users.email, email));
  if (user && !user.suspendedAt) {
    const token = await issueToken(user.id, "reset_password");
    await sendPasswordResetEmail(user, `${env().APP_URL}/nova-palavra-passe?token=${token}`);
  }
  // A resposta é igual quer a conta exista ou não.
  return { ok: true, message: "Se existir uma conta com esse email, enviámos uma ligação válida durante 1 hora." };
}

export async function resetPassword(_prev: ActionState, form: FormData): Promise<ActionState> {
  const parsed = passwordField.safeParse(form.get("password"));
  if (!parsed.success) return { errors: { password: parsed.error.issues[0]!.message } };
  if (!(await allowAttempt(`reset-use:${await clientIp()}`, 20, 3600))) return { message: TOO_MANY };

  const userId = await consumeToken(String(form.get("token") ?? ""), "reset_password");
  if (!userId) return { message: "Esta ligação já foi usada ou expirou. Pede uma nova." };
  // Quem abriu a ligação provou que controla o email.
  await db
    .update(users)
    .set({ passwordHash: await hashPassword(parsed.data), emailVerifiedAt: new Date() })
    .where(eq(users.id, userId));
  await destroyAllSessions(userId);
  redirect("/entrar?estado=palavra-passe-alterada");
}

export async function verifyEmail(_prev: ActionState, form: FormData): Promise<ActionState> {
  const userId = await consumeToken(String(form.get("token") ?? ""), "verify_email");
  if (!userId) return { message: "Esta ligação já foi usada ou expirou. Entra na tua conta e pede uma nova." };
  await db.update(users).set({ emailVerifiedAt: new Date() }).where(eq(users.id, userId));
  return { ok: true, message: "Email confirmado." };
}

export async function resendVerification(): Promise<ActionState> {
  const user = await requireUser();
  if (user.emailVerifiedAt) return { ok: true, message: "O teu email já está confirmado." };
  if (!(await allowAttempt(`verify:${user.id}`, 3, 3600))) return { message: TOO_MANY };
  const sent = await mailVerification(user);
  return sent
    ? { ok: true, message: `Enviámos uma nova ligação para ${user.email}.` }
    : { message: "Não foi possível enviar o email. Tenta mais tarde." };
}
