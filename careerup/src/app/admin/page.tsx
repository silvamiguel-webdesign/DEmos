import { CircleAlert, CircleCheck } from "lucide-react";
import { BarChart } from "@/components/ui/bar-chart";
import { PageHeader, Panel } from "@/components/ui/display";
import { features } from "@/config/env";
import { formatPrice, PLANS } from "@/config/plans";
import { formatNumber, formatShortDate } from "@/lib/format";
import { platformStats } from "@/modules/admin/queries";
import { requireAdmin } from "@/modules/auth/session";

export default async function AdminPage() {
  await requireAdmin();
  const s = await platformStats();
  const stats = [
    ["Utilizadores", s.users, `${formatNumber(s.newUsers)} nos últimos 30 dias`],
    ["Ativos em 30 dias", s.activeUsers, "Editaram um CV ou fizeram uma entrevista"],
    ["Subscrições pagas", s.premium + s.pro, `${s.premium} Premium, ${s.pro} Pro`],
    ["CVs guardados", s.cvs, `${formatNumber(s.interviews)} entrevistas avaliadas`],
  ] as const;
  const setup = [
    [features.billing(), "Pagamentos (Stripe)", "Falta configurar as chaves e os preços. As subscrições estão desligadas."],
    [features.ai(), "Inteligência artificial", "Falta ANTHROPIC_API_KEY. O simulador e a análise estão desligados."],
    [features.email(), "Envio de email", "Falta SMTP_URL ou EMAIL_FROM. Ninguém consegue recuperar a palavra-passe."],
    [features.legal(), "Identificação legal", "Faltam dados do prestador nos termos, na privacidade e no rodapé."],
  ] as const;
  const mrr = s.premium * PLANS.premium.priceCents + s.pro * PLANS.pro.priceCents;
  return (
    <>
      <PageHeader title="Resumo" />
      <dl className="mb-5 grid gap-px overflow-hidden rounded-panel border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
        {stats.map(([label, value, note]) => (
          <div key={label} className="bg-white p-5"><dt className="text-sm text-muted">{label}</dt><dd><span className="block text-3xl font-bold text-navy">{formatNumber(value)}</span><span className="text-sm text-muted">{note}</span></dd></div>
        ))}
      </dl>
      <div className="grid gap-5 lg:grid-cols-3">
        <Panel className="lg:col-span-2">
          <BarChart title="Novos registos por dia, últimos 30 dias" unit={["registo", "registos"]} data={s.signups.map((d) => { const label = formatShortDate(new Date(`${d.day}T12:00:00Z`)); return { label, value: d.n }; })} />
        </Panel>
        <Panel title="Receita e consumo">
          <dl className="space-y-4">
            <div><dt className="text-sm text-muted">Receita mensal a preço de tabela</dt><dd className="text-xl font-bold text-navy">{formatPrice(mrr)}</dd><dd className="text-sm text-muted">Sem descontos, impostos nem comissões</dd></div>
            <div><dt className="text-sm text-muted">Utilizações de IA em 30 dias</dt><dd className="text-xl font-bold text-navy">{formatNumber(s.ai.runs)}</dd><dd className="text-sm text-muted">{formatNumber(s.ai.input)} tokens de entrada, {formatNumber(s.ai.output)} de saída</dd></div>
          </dl>
        </Panel>
        <Panel title="Estado da configuração" className="lg:col-span-3">
          <ul className="divide-y divide-line">
            {setup.map(([ok, label, problem]) => (
              <li key={label} className="flex items-start gap-3 py-3">
                {ok ? <CircleCheck aria-hidden className="mt-0.5 size-5 shrink-0 text-good" /> : <CircleAlert aria-hidden className="mt-0.5 size-5 shrink-0 text-warn" />}
                <p><strong className="text-navy">{label}</strong><span className="block text-sm text-muted">{ok ? "Configurado" : problem}</span></p>
              </li>
            ))}
          </ul>
        </Panel>
      </div>
    </>
  );
}
