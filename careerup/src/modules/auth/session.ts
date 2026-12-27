import "server-only";
import { and, eq, gt, isNull, lt } from "drizzle-orm";
import { cookies } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { cache } from "react";
import { env } from "@/config/env";
import { db } from "@/db";
import { sessions, subscriptions, users } from "@/db/schema";
import { effectivePlan } from "@/modules/billing/entitlements";
import { hashToken, newToken } from "./tokens";

const LIFETIME_MS = 30 * 24 * 3600_000;

// O prefixo __Host- obriga a HTTPS, por isso só é usado quando o site está em HTTPS.
const secure = () => env().APP_URL.startsWith("https://");
const cookieName = () => (secure() ? "__Host-careerup" : "careerup");

export async function createSession(userId: string) {
  const token = newToken();
  const expiresAt = new Date(Date.now() + LIFETIME_MS);
  await db.delete(sessions).where(and(eq(sessions.userId, userId), lt(sessions.expiresAt, new Date())));
  await db.insert(sessions).values({ id: hashToken(token), userId, expiresAt });
  (await cookies()).set(cookieName(), token, {
    httpOnly: true,
    secure: secure(),
    sameSite: "lax",
    path: "/",
    expires: expiresAt,
  });
}

export async function destroySession() {
  const jar = await cookies();
  const token = jar.get(cookieName())?.value;
  if (token) await db.delete(sessions).where(eq(sessions.id, hashToken(token)));
  jar.delete({ name: cookieName(), path: "/", secure: secure() });
}

export async function destroyAllSessions(userId: string) {
  await db.delete(sessions).where(eq(sessions.userId, userId));
}

/** Utilizador autenticado, com o plano efetivo já calculado. Uma consulta por pedido. */
export const currentUser = cache(async () => {
  const token = (await cookies()).get(cookieName())?.value;
  if (!token) return null;
  const [row] = await db
    .select({ user: users, subscription: subscriptions })
    .from(sessions)
    .innerJoin(users, eq(users.id, sessions.userId))
    .leftJoin(subscriptions, eq(subscriptions.userId, users.id))
    .where(and(eq(sessions.id, hashToken(token)), gt(sessions.expiresAt, new Date()), isNull(users.suspendedAt)));
  if (!row) return null;
  // O resumo da palavra-passe nunca sai desta camada.
  const { passwordHash: _omit, ...user } = row.user;
  void _omit;
  return { ...user, subscription: row.subscription, plan: effectivePlan(row.user, row.subscription) };
});

export type CurrentUser = NonNullable<Awaited<ReturnType<typeof currentUser>>>;

export async function requireUser(): Promise<CurrentUser> {
  return (await currentUser()) ?? redirect("/entrar");
}

export async function requireAdmin(): Promise<CurrentUser> {
  const user = await requireUser();
  // 404 em vez de 403: não confirma que a área existe.
  if (user.role !== "admin") notFound();
  return user;
}
