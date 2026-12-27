import { env, features } from "@/config/env";
import { stripe } from "@/modules/billing/stripe";
import { handleStripeEvent } from "@/modules/billing/sync";

export async function POST(request: Request) {
  if (!features.billing()) return new Response("Pagamentos desligados", { status: 503 });
  const signature = request.headers.get("stripe-signature") ?? "";
  let event;
  try {
    event = stripe().webhooks.constructEvent(await request.text(), signature, env().STRIPE_WEBHOOK_SECRET!);
  } catch {
    return new Response("Assinatura inválida", { status: 400 });
  }
  try {
    await handleStripeEvent(event);
  } catch (error) {
    console.error(`[stripe] ${event.type} ${event.id}:`, error);
    return new Response("Erro ao processar", { status: 500 });
  }
  return Response.json({ received: true });
}
