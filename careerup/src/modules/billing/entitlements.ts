import { planRank, type PlanId } from "@/config/plans";

type Granted = { grantedPlan: PlanId | null; grantedUntil: Date | null };
type Sub = { plan: PlanId; status: string } | null | undefined;

/** `past_due` mantém o acesso enquanto o Stripe volta a tentar a cobrança. */
export const LIVE_STATUSES = ["active", "trialing", "past_due"];
export const isLive = (sub: Sub): boolean => Boolean(sub && LIVE_STATUSES.includes(sub.status));

export function effectivePlan(user: Granted, sub: Sub, now = new Date()): PlanId {
  const paid: PlanId = sub && isLive(sub) ? sub.plan : "free";
  const granted: PlanId =
    user.grantedPlan && user.grantedUntil && user.grantedUntil > now ? user.grantedPlan : "free";
  return planRank(granted) > planRank(paid) ? granted : paid;
}
