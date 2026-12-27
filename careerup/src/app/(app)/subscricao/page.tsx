import { PlanCards } from "@/components/plan-cards";
import { ActionButton } from "@/components/ui/confirm-button";
import { Alert, Meter, PageHeader, Panel } from "@/components/ui/display";
import { ActionForm } from "@/components/ui/form";
import { features } from "@/config/env";
import { formatPrice, PLANS } from "@/config/plans";
import { formatDate } from "@/lib/format";
import { requireUser } from "@/modules/auth/session";
import { openPortal, startCheckout } from "@/modules/billing/actions";
import { confirmCheckout } from "@/modules/billing/checkout-return";
import { isLive } from "@/modules/billing/entitlements";
import { quotaStatus } from "@/modules/billing/quota";

export const metadata = { title: "Subscrição" };

export default async function SubscriptionPage({ searchParams }: PageProps<"/subscricao">) {
  const { sessao } = await searchParams;
  const user = await requireUser();
  if (typeof sessao === "string") await confirmCheckout(user, sessao);

  const sub = user.subscription;
  const live = isLive(sub);
  const billing = features.billing();
  const [interviews, analyses] = await Promise.all([quotaStatus(user.id, user.plan, "interview"), quotaStatus(user.id, user.plan, "cv_analysis")]);
  return (
    <>
      <PageHeader title="Subscrição" description="Vê o que o teu plano inclui, muda de plano ou cancela quando quiseres." />
      {sub?.status === "past_due" ? (
        <div className="mb-6"><Alert tone="bad">O último pagamento falhou. Atualiza o método de pagamento para não perderes o acesso.</Alert></div>
      ) : null}
      {!billing ? <div className="mb-6"><Alert tone="warn">Os pagamentos ainda não estão ativos. Podes continuar a usar o teu plano atual.</Alert></div> : null}
      <div className="mb-10 grid gap-5 md:grid-cols-2">
        <Panel title={`Plano ${PLANS[user.plan].name}`}>
          <p className="mb-5 text-muted">
            {live && sub?.cancelAt
              ? `Cancelado. Manténs o acesso até ${formatDate(sub.cancelAt)}.`
              : live && sub?.currentPeriodEnd
                ? `${formatPrice(PLANS[sub.plan].priceCents)} por mês. Próxima renovação a ${formatDate(sub.currentPeriodEnd)}.`
                : user.plan !== "free" && user.grantedUntil
                  ? `Acesso oferecido até ${formatDate(user.grantedUntil)}. Não é renovado nem cobrado.`
                  : "Sem custos nem data de fim."}
          </p>
          {billing && user.stripeCustomerId ? <ActionButton action={openPortal} variant="outline" pendingLabel="A abrir…">{live ? "Mudar, cancelar ou ver faturas" : "Ver pagamentos anteriores"}</ActionButton> : null}
        </Panel>
        {interviews.limit ? (
          <Panel title="Utilização este mês">
            <div className="space-y-5">
              <Meter label="Simulações de entrevista" value={interviews.used} max={interviews.limit} text={`${interviews.used} de ${interviews.limit}`} />
              {analyses.limit ? <Meter label="Análises de CV" value={analyses.used} max={analyses.limit} text={`${analyses.used} de ${analyses.limit}`} /> : null}
            </div>
          </Panel>
        ) : null}
      </div>
      <h2 className="mb-5 text-2xl font-bold">Planos</h2>
      <PlanCards
        current={user.plan}
        action={(plan) =>
          plan === "free" ? (
            <p className="text-sm text-muted">{live ? "Para voltares ao Gratuito, cancela a subscrição." : "Incluído em todas as contas."}</p>
          ) : live && sub?.plan === plan ? (
            <p className="text-sm text-muted">É o plano que tens agora.</p>
          ) : billing ? (
            <ActionForm action={startCheckout} submit={live ? `Mudar para ${PLANS[plan].name}` : `Subscrever ${PLANS[plan].name}`} pendingLabel="A abrir o pagamento…" fullWidth>
              <input type="hidden" name="plan" value={plan} />
            </ActionForm>
          ) : (
            <p className="text-sm text-muted">Disponível assim que os pagamentos estiverem ativos.</p>
          )
        }
      />
      <p className="mt-6 text-sm text-muted">Pagamento mensal processado pela Stripe. Cancelas quando quiseres e manténs o acesso até ao fim do período pago.</p>
    </>
  );
}
