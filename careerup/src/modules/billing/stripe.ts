import "server-only";
import Stripe from "stripe";
import { env } from "@/config/env";
import type { PaidPlanId } from "@/config/plans";

let client: Stripe | undefined;

export function stripe(): Stripe {
  if (!client) {
    const { STRIPE_SECRET_KEY, STRIPE_API_BASE } = env();
    if (!STRIPE_SECRET_KEY) throw new Error("STRIPE_SECRET_KEY em falta.");
    const base = STRIPE_API_BASE ? new URL(STRIPE_API_BASE) : null;
    client = new Stripe(
      STRIPE_SECRET_KEY,
      base ? { host: base.hostname, port: base.port, protocol: base.protocol === "http:" ? "http" : "https" } : {},
    );
  }
  return client;
}

export function priceFor(plan: PaidPlanId): string {
  const price = plan === "pro" ? env().STRIPE_PRICE_PRO : env().STRIPE_PRICE_PREMIUM;
  if (!price) throw new Error(`Preço do plano ${plan} em falta. Corre: npm run stripe:setup`);
  return price;
}

/** Os preços antigos (de quem já subscreveu) são reconhecidos pelos metadados que o stripe:setup lhes dá. */
export function planForPrice(price: Pick<Stripe.Price, "id" | "metadata"> | undefined): PaidPlanId | null {
  if (!price) return null;
  const { STRIPE_PRICE_PREMIUM, STRIPE_PRICE_PRO } = env();
  if (price.id === STRIPE_PRICE_PRO) return "pro";
  if (price.id === STRIPE_PRICE_PREMIUM) return "premium";
  const plan = price.metadata?.careerup_plan;
  return plan === "premium" || plan === "pro" ? plan : null;
}
