import "server-only";
import { and, count, eq, gt, or, sql } from "drizzle-orm";
import { PLANS, type AiFeature, type PlanId } from "@/config/plans";
import { db, type Tx } from "@/db";
import { aiUsage, users } from "@/db/schema";

export class QuotaError extends Error {}

// Uma reserva sem desfecho (o servidor foi abaixo) deixa de contar ao fim deste tempo.
const RESERVATION = sql`now() - interval '10 minutes'`;
const MONTH_START = sql`date_trunc('month', now() at time zone 'Europe/Lisbon') at time zone 'Europe/Lisbon'`;

async function countUsed(tx: Tx | typeof db, userId: string, feature: AiFeature) {
  const [row] = await tx
    .select({ n: count() })
    .from(aiUsage)
    .where(
      and(
        eq(aiUsage.userId, userId),
        eq(aiUsage.feature, feature),
        gt(aiUsage.createdAt, MONTH_START),
        or(eq(aiUsage.status, "succeeded"), and(eq(aiUsage.status, "reserved"), gt(aiUsage.createdAt, RESERVATION))),
      ),
    );
  return row?.n ?? 0;
}

export async function quotaStatus(userId: string, plan: PlanId, feature: AiFeature) {
  const limit = PLANS[plan].limits.monthly[feature];
  const used = await countUsed(db, userId, feature);
  return { limit, used, remaining: Math.max(0, limit - used) };
}

/**
 * Reserva uma utilização. Bloqueia a linha do utilizador, para que pedidos
 * simultâneos sejam contados um de cada vez.
 */
export async function reserveUsage(userId: string, plan: PlanId, feature: AiFeature) {
  return db.transaction(async (tx) => {
    await tx.select({ id: users.id }).from(users).where(eq(users.id, userId)).for("update");
    const limit = PLANS[plan].limits.monthly[feature];
    if (limit === 0) throw new QuotaError("O teu plano não inclui esta funcionalidade.");
    if ((await countUsed(tx, userId, feature)) >= limit) {
      throw new QuotaError("Atingiste o limite deste mês. O contador volta a zero no dia 1.");
    }
    const [row] = await tx.insert(aiUsage).values({ userId, feature }).returning({ id: aiUsage.id });
    return row!.id;
  });
}

type Tokens = { inputTokens: number; outputTokens: number };

export const confirmUsage = (id: string, t: Tokens) =>
  db.update(aiUsage).set({ status: "succeeded", ...t }).where(eq(aiUsage.id, id));

export const releaseUsage = (id: string) => db.update(aiUsage).set({ status: "failed" }).where(eq(aiUsage.id, id));
