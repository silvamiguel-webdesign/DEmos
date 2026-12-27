import "server-only";
import { and, count, desc, eq, gt, ilike, inArray, or, sql, sum } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { adminActions, aiUsage, cvs, interviews, subscriptions, users } from "@/db/schema";
import { LIVE_STATUSES } from "@/modules/billing/entitlements";

export const PAGE_SIZE = 25;
const last30Days = sql`now() - interval '30 days'`;
const n = (rows: { n: number }[]) => rows[0]?.n ?? 0;

export async function platformStats() {
  const [total, recent, active, live, cvCount, interviewCount, usage, signups] = await Promise.all([
    db.select({ n: count() }).from(users),
    db.select({ n: count() }).from(users).where(gt(users.createdAt, last30Days)),
    db.execute<{ n: number }>(sql`
      select count(distinct user_id)::int as n from (
        select user_id from cvs where updated_at > ${last30Days}
        union all select user_id from interviews where created_at > ${last30Days}
      ) t`),
    db
      .select({ plan: subscriptions.plan, n: count() })
      .from(subscriptions)
      .where(inArray(subscriptions.status, LIVE_STATUSES))
      .groupBy(subscriptions.plan),
    db.select({ n: count() }).from(cvs),
    db.select({ n: count() }).from(interviews).where(eq(interviews.status, "completed")),
    db
      .select({ input: sum(aiUsage.inputTokens).mapWith(Number), output: sum(aiUsage.outputTokens).mapWith(Number), n: count() })
      .from(aiUsage)
      .where(and(gt(aiUsage.createdAt, last30Days), eq(aiUsage.status, "succeeded"))),
    db.execute<{ day: string; n: number }>(sql`
      select to_char(d, 'YYYY-MM-DD') as day, count(u.id)::int as n
      from generate_series(
        date_trunc('day', now() at time zone 'Europe/Lisbon') - interval '29 days',
        date_trunc('day', now() at time zone 'Europe/Lisbon'), interval '1 day') d
      left join users u on date_trunc('day', u.created_at at time zone 'Europe/Lisbon') = d
      group by d order by d`),
  ]);
  return {
    users: n(total),
    newUsers: n(recent),
    activeUsers: active.rows[0]?.n ?? 0,
    premium: live.find((r) => r.plan === "premium")?.n ?? 0,
    pro: live.find((r) => r.plan === "pro")?.n ?? 0,
    cvs: n(cvCount),
    interviews: n(interviewCount),
    ai: { runs: usage[0]?.n ?? 0, input: usage[0]?.input ?? 0, output: usage[0]?.output ?? 0 },
    signups: signups.rows,
  };
}

const publicUser = {
  id: users.id,
  name: users.name,
  email: users.email,
  role: users.role,
  createdAt: users.createdAt,
  emailVerifiedAt: users.emailVerifiedAt,
  suspendedAt: users.suspendedAt,
  grantedPlan: users.grantedPlan,
  grantedUntil: users.grantedUntil,
  stripeCustomerId: users.stripeCustomerId,
};

export async function searchUsers(query: string, page: number) {
  const term = `%${query.replace(/[\\%_]/g, "\\$&")}%`;
  const where = query ? or(ilike(users.name, term), ilike(users.email, term)) : undefined;
  const [rows, total] = await Promise.all([
    db
      .select({ user: publicUser, subscription: subscriptions })
      .from(users)
      .leftJoin(subscriptions, eq(subscriptions.userId, users.id))
      .where(where)
      .orderBy(desc(users.createdAt), users.id)
      .limit(PAGE_SIZE)
      .offset((page - 1) * PAGE_SIZE),
    db.select({ n: count() }).from(users).where(where),
  ]);
  return { rows, total: n(total) };
}

/** A administração vê contagens, não o conteúdo dos CVs nem das entrevistas. */
export async function userDetail(id: string) {
  if (!z.uuid().safeParse(id).success) return null;
  const [row] = await db
    .select({ user: publicUser, subscription: subscriptions })
    .from(users)
    .leftJoin(subscriptions, eq(subscriptions.userId, users.id))
    .where(eq(users.id, id));
  if (!row) return null;
  const [cvCount, interviewCount, history] = await Promise.all([
    db.select({ n: count() }).from(cvs).where(eq(cvs.userId, id)),
    db.select({ n: count() }).from(interviews).where(eq(interviews.userId, id)),
    db
      .select({ id: adminActions.id, action: adminActions.action, detail: adminActions.detail, createdAt: adminActions.createdAt, admin: users.name })
      .from(adminActions)
      .leftJoin(users, eq(users.id, adminActions.adminId))
      .where(eq(adminActions.targetUserId, id))
      .orderBy(desc(adminActions.createdAt))
      .limit(20),
  ]);
  return { ...row, cvs: n(cvCount), interviews: n(interviewCount), history };
}

export async function listSubscriptions(page: number) {
  const [rows, total] = await Promise.all([
    db
      .select({ subscription: subscriptions, user: { id: users.id, name: users.name, email: users.email } })
      .from(subscriptions)
      .innerJoin(users, eq(users.id, subscriptions.userId))
      .orderBy(desc(subscriptions.updatedAt), subscriptions.id)
      .limit(PAGE_SIZE)
      .offset((page - 1) * PAGE_SIZE),
    db.select({ n: count() }).from(subscriptions),
  ]);
  return { rows, total: n(total) };
}
