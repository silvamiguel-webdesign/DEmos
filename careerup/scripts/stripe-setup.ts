/** Cria no Stripe os produtos, os preços e o portal do cliente. Pode correr-se várias vezes sem duplicar. */
import "dotenv/config";
import Stripe from "stripe";
import { PLANS, type PaidPlanId } from "@/config/plans";

const key = process.env.STRIPE_SECRET_KEY;
if (!key) {
  console.error("Define STRIPE_SECRET_KEY no ficheiro .env (começa pela chave de teste, sk_test_…).");
  process.exit(1);
}
const base = process.env.STRIPE_API_BASE ? new URL(process.env.STRIPE_API_BASE) : null;
const stripe = new Stripe(key, base ? { host: base.hostname, port: base.port, protocol: "http" } : {});
const appUrl = (process.env.APP_URL ?? "http://localhost:3000").replace(/\/$/, "");

async function ensurePrice(plan: PaidPlanId) {
  const lookupKey = `careerup_${plan}_monthly`;
  const amount = PLANS[plan].priceCents;
  const { data } = await stripe.prices.list({ lookup_keys: [lookupKey], active: true, limit: 1 });
  const existing = data[0];
  if (existing && existing.unit_amount === amount) return existing;
  const product = existing
    ? typeof existing.product === "string" ? existing.product : existing.product.id
    : (await stripe.products.create({ name: `CareerUp ${PLANS[plan].name}`, metadata: { plan } })).id;
  return stripe.prices.create({
    product,
    currency: "eur",
    unit_amount: amount,
    recurring: { interval: "month" },
    tax_behavior: "inclusive",
    lookup_key: lookupKey,
    transfer_lookup_key: true,
    metadata: { careerup_plan: plan },
  });
}

const [premium, pro] = await Promise.all([ensurePrice("premium"), ensurePrice("pro")]);
const productOf = (p: Stripe.Price) => (typeof p.product === "string" ? p.product : p.product.id);

const settings = {
  business_profile: { privacy_policy_url: `${appUrl}/privacidade`, terms_of_service_url: `${appUrl}/termos` },
  default_return_url: `${appUrl}/subscricao`,
  features: {
    invoice_history: { enabled: true },
    payment_method_update: { enabled: true },
    customer_update: { enabled: true, allowed_updates: ["address", "tax_id"] },
    subscription_cancel: { enabled: true, mode: "at_period_end" },
    subscription_update: {
      enabled: true,
      default_allowed_updates: ["price"],
      proration_behavior: "create_prorations",
      products: [premium, pro].map((p) => ({ product: productOf(p), prices: [p.id] })),
    },
  },
} satisfies Stripe.BillingPortal.ConfigurationCreateParams;

const { data: portals } = await stripe.billingPortal.configurations.list({ active: true, limit: 100 });
const mine = portals.find((c) => c.metadata?.app === "careerup");
const portal = mine
  ? await stripe.billingPortal.configurations.update(mine.id, settings)
  : await stripe.billingPortal.configurations.create({ ...settings, metadata: { app: "careerup" } });

console.log(`
Copia para o ficheiro .env:

STRIPE_PRICE_PREMIUM=${premium.id}
STRIPE_PRICE_PRO=${pro.id}
STRIPE_PORTAL_CONFIGURATION=${portal.id}

Falta o webhook. No Stripe, cria um para ${appUrl}/api/stripe/webhook com os eventos:
  checkout.session.completed
  customer.subscription.created
  customer.subscription.updated
  customer.subscription.deleted
  customer.subscription.paused
  customer.subscription.resumed
e copia o segredo para STRIPE_WEBHOOK_SECRET.
`);
