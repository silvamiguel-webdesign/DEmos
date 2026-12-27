import "server-only";
import { eq, notInArray, or } from "drizzle-orm";
import type Stripe from "stripe";
import { db } from "@/db";
import { stripeEvents, subscriptions, users } from "@/db/schema";
import { LIVE_STATUSES } from "./entitlements";
import { planForPrice, stripe } from "./stripe";

const toDate = (seconds: number | null | undefined) => (seconds ? new Date(seconds * 1000) : null);

/** Copia para a base de dados o estado atual da subscrição, lido diretamente no Stripe. */
export async function syncSubscription(subscriptionId: string) {
  const sub = await stripe().subscriptions.retrieve(subscriptionId);
  const customerId = typeof sub.customer === "string" ? sub.customer : sub.customer.id;
  const [user] = await db.select({ id: users.id }).from(users).where(eq(users.stripeCustomerId, customerId));
  if (!user) return; // conta entretanto apagada

  const item = sub.items.data[0];
  const plan = planForPrice(item?.price);
  if (!plan) throw new Error(`A subscrição ${sub.id} usa um preço que não corresponde a nenhum plano.`);

  const row = {
    stripeSubscriptionId: sub.id,
    plan,
    status: sub.status as string,
    currentPeriodEnd: toDate(item?.current_period_end),
    cancelAt: toDate(sub.cancel_at) ?? (sub.cancel_at_period_end ? toDate(item?.current_period_end) : null),
    updatedAt: new Date(),
  };
  const incomingIsLive = LIVE_STATUSES.includes(sub.status);
  await db
    .insert(subscriptions)
    .values({ userId: user.id, ...row })
    .onConflictDoUpdate({
      target: subscriptions.userId,
      set: row,
      // O fim de uma subscrição antiga não pode apagar uma nova que esteja ativa.
      setWhere: incomingIsLive
        ? undefined
        : or(eq(subscriptions.stripeSubscriptionId, sub.id), notInArray(subscriptions.status, LIVE_STATUSES)),
    });
}

function subscriptionIdOf(event: Stripe.Event): string | null {
  switch (event.type) {
    case "checkout.session.completed": {
      const s = event.data.object.subscription;
      return typeof s === "string" ? s : (s?.id ?? null);
    }
    case "customer.subscription.created":
    case "customer.subscription.updated":
    case "customer.subscription.deleted":
    case "customer.subscription.paused":
    case "customer.subscription.resumed":
      return event.data.object.id;
    default:
      return null;
  }
}

/** Se falhar, lança erro: o webhook responde 500 e o Stripe volta a tentar. */
export async function handleStripeEvent(event: Stripe.Event) {
  const [seen] = await db.select().from(stripeEvents).where(eq(stripeEvents.id, event.id));
  if (seen) return;
  const id = subscriptionIdOf(event);
  if (id) await syncSubscription(id);
  await db.insert(stripeEvents).values({ id: event.id, type: event.type }).onConflictDoNothing();
}
