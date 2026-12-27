import "server-only";
import { redirect } from "next/navigation";
import { features } from "@/config/env";
import type { CurrentUser } from "@/modules/auth/session";
import { stripe } from "./stripe";
import { syncSubscription } from "./sync";

/** No regresso do pagamento, atualiza já o plano, sem esperar pelo webhook. */
export async function confirmCheckout(user: CurrentUser, sessionId: string) {
  if (features.billing() && user.stripeCustomerId) {
    try {
      const session = await stripe().checkout.sessions.retrieve(sessionId);
      const customer = typeof session.customer === "string" ? session.customer : session.customer?.id;
      const id = typeof session.subscription === "string" ? session.subscription : session.subscription?.id;
      if (customer === user.stripeCustomerId && id) await syncSubscription(id);
    } catch (error) {
      console.error("[stripe] regresso do pagamento:", error); // o webhook trata do resto
    }
  }
  redirect("/subscricao");
}
