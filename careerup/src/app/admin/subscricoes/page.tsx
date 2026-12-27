import Link from "next/link";
import { ButtonAnchor } from "@/components/ui/button";
import { Badge, PageHeader, Pagination } from "@/components/ui/display";
import { PLANS } from "@/config/plans";
import { formatShortDate, plural } from "@/lib/format";
import { listSubscriptions, PAGE_SIZE } from "@/modules/admin/queries";
import { requireAdmin } from "@/modules/auth/session";

const STATUS: Record<string, [string, "good" | "warn" | "bad" | "neutral"]> = {
  active: ["Ativa", "good"], trialing: ["Em teste", "good"], past_due: ["Pagamento em atraso", "warn"], unpaid: ["Por pagar", "bad"],
  incomplete: ["Incompleta", "warn"], incomplete_expired: ["Expirada", "neutral"], canceled: ["Cancelada", "neutral"], paused: ["Em pausa", "neutral"],
};

export default async function AdminSubscriptionsPage({ searchParams }: PageProps<"/admin/subscricoes">) {
  await requireAdmin();
  const page = Math.max(1, Math.min(100_000, Number.parseInt(String((await searchParams).pagina ?? "1"), 10) || 1));
  const { rows, total } = await listSubscriptions(page);
  return (
    <>
      <PageHeader title="Subscrições" description={`${plural(total, "subscrição", "subscrições")}. Reembolsos, faturas e cancelamentos fazem-se no Stripe.`} action={<ButtonAnchor href="https://dashboard.stripe.com/subscriptions" target="_blank" rel="noreferrer" variant="outline">Abrir o Stripe</ButtonAnchor>} />
      {rows.length ? (
        <div className="overflow-x-auto rounded-panel border border-line">
          <table className="w-full min-w-[640px] text-left">
            <thead className="bg-surface text-sm text-muted"><tr><th className="px-5 py-3 font-medium">Utilizador</th><th className="px-5 py-3 font-medium">Plano</th><th className="px-5 py-3 font-medium">Estado</th><th className="px-5 py-3 font-medium">Renova ou termina</th></tr></thead>
            <tbody>
              {rows.map(({ subscription: s, user }) => {
                const [label, tone] = STATUS[s.status] ?? [s.status, "neutral" as const];
                const end = s.cancelAt ?? s.currentPeriodEnd;
                return (
                  <tr key={s.id} className="border-t border-line">
                    <td className="px-5 py-3"><Link href={`/admin/utilizadores/${user.id}`} className="font-semibold text-navy hover:text-electric">{user.name}</Link><span className="block text-sm text-muted">{user.email}</span></td>
                    <td className="px-5 py-3">{PLANS[s.plan].name}</td>
                    <td className="px-5 py-3"><Badge tone={tone}>{label}</Badge></td>
                    <td className="px-5 py-3 tabular-nums">{end ? `${formatShortDate(end)}${s.cancelAt ? " (termina)" : ""}` : "Sem data"}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : <p className="text-muted">Ainda não há subscrições. Aparecem aqui assim que alguém subscrever.</p>}
      <Pagination page={page} total={total} size={PAGE_SIZE} href={(p) => `/admin/subscricoes?pagina=${p}`} />
    </>
  );
}
