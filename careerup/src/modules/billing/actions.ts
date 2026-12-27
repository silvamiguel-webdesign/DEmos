"use server";
import { and, eq, isNull } from "drizzle-orm";
import { redirect } from "next/navigation";
import { z } from "zod";
import { env, features } from "@/config/env";
import { db } from "@/db";
import { users } from "@/db/schema";
import type { ActionState } from "@/lib/action-state";
import { requireUser, type CurrentUser } from "@/modules/auth/session";
import { isLive } from "./entitlements";
import { priceFor, stripe } from "./stripe";

const UNAVAILABLE = "Os pagamentos ainda não estão ativos.";
const FAILED = "Não foi possível contactar o serviço de pagamentos. Tenta de novo dentro de momentos.";

async function customerId(user: CurrentUser) {
  if (user.stripeCustomerId) return user.stripeCustomerId;
  const customer = await stripe().customers.create(
    { email: user.email, name: user.name, preferred_locales: ["pt-PT"], metadata: { userId: user.id } },
    { idempotencyKey: `customer-${user.id}` },
  );
  await db
    .update(users)
    .set({ stripeCustomerId: customer.id })
    .where(and(eq(users.id, user.id), isNull(users.stripeCustomerId)));
  return customer.id;
}

async function portalUrl(customer: string) {
  const session = await stripe().billingPortal.sessions.create({
    customer,
    return_url: `${env().APP_URL}/subscricao`,
    locale: "pt",
    configuration: env().STRIPE_PORTAL_CONFIGURATION,
  });
  return session.url;
}

export async function startCheckout(_prev: ActionState, form: FormData): Promise<ActionState> {
  const user = await requireUser();
  if (!features.billing()) return { message: UNAVAILABLE };
  const plan = z.enum(["premium", "pro"]).safeParse(form.get("plan"));
  if (!plan.success) return { message: "Plano desconhecido." };

  let url: string | null;
  try {
    const customer = await customerId(user);
    if (isLive(user.subscription)) {
      // Já é cliente: muda de plano no portal, sem criar uma segunda subscrição.
      url = await portalUrl(customer);
    } else {
      // Fecha tentativas anteriores, para não ser possível pagar duas vezes.
      const open = await stripe().checkout.sessions.list({ customer, status: "open", limit: 10 });
      await Promise.all(open.data.map((s) => stripe().checkout.sessions.expire(s.id)));
      const session = await stripe().checkout.sessions.create({
        mode: "subscription",
        customer,
        line_items: [{ price: priceFor(plan.data), quantity: 1 }],
        subscription_data: { metadata: { userId: user.id } },
        locale: "pt",
        allow_promotion_codes: true,
        tax_id_collection: { enabled: true },
        customer_update: { name: "auto", address: "auto" },
        success_url: `${env().APP_URL}/subscricao?sessao={CHECKOUT_SESSION_ID}`,
        cancel_url: `${env().APP_URL}/subscricao`,
      });
      url = session.url;
    }
  } catch (error) {
    console.error("[stripe] checkout:", error);
    return { message: FAILED };
  }
  if (!url) return { message: FAILED };
  redirect(url);
}

export async function openPortal(): Promise<ActionState> {
  const user = await requireUser();
  if (!features.billing() || !user.stripeCustomerId) return { message: UNAVAILABLE };
  let url: string;
  try {
    url = await portalUrl(user.stripeCustomerId);
  } catch (error) {
    console.error("[stripe] portal:", error);
    return { message: FAILED };
  }
  redirect(url);
}
