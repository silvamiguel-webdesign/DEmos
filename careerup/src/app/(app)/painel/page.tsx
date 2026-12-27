import { Circle, CircleCheck, FileText, FolderOpen, MessagesSquare, ScanSearch } from "lucide-react";
import Link from "next/link";
import { BarChart } from "@/components/ui/bar-chart";
import { ButtonLink } from "@/components/ui/button";
import { Alert, Meter, PageHeader, Panel } from "@/components/ui/display";
import { PLANS } from "@/config/plans";
import { ROADMAP } from "@/config/roadmap";
import { formatDate, formatShortDate } from "@/lib/format";
import { requireUser } from "@/modules/auth/session";
import { isLive } from "@/modules/billing/entitlements";
import { dashboardData } from "@/modules/dashboard/queries";

export const metadata = { title: "Painel" };

export default async function DashboardPage() {
  const user = await requireUser();
  const data = await dashboardData(user);
  const done = data.steps.filter((s) => s.done).length;
  const next = data.steps.find((s) => !s.done);
  const tools = [
    { href: "/cv", icon: FileText, name: "Currículos", text: data.cvs.length ? "Editar e exportar em PDF" : "Criar o primeiro CV" },
    { href: "/entrevistas", icon: MessagesSquare, name: "Entrevistas", text: user.plan === "free" ? "Incluído no Premium" : "Treinar com perguntas para a tua profissão" },
    { href: "/cv", icon: ScanSearch, name: "Análise de CV", text: user.plan === "pro" ? "Abre um CV para o analisar" : "Incluído no Pro" },
    { href: "/recursos", icon: FolderOpen, name: "Recursos", text: "Cartas, emails, guias e portefólio" },
  ];
  return (
    <>
      <PageHeader
        title={`Olá, ${user.name.split(" ")[0]}`}
        description={next ? `Próximo passo: ${next.label.charAt(0).toLowerCase()}${next.label.slice(1)}.` : "Concluíste todos os passos. Continua a treinar antes de cada entrevista."}
        action={next ? <ButtonLink href={next.href}>Continuar</ButtonLink> : <ButtonLink href="/entrevistas/nova">Nova simulação</ButtonLink>}
      />
      {data.pending ? (
        <div className="mb-6">
          <Alert tone="info" action={<ButtonLink href={`/entrevistas/${data.pending.id}`} variant="navy" size="sm">Retomar</ButtonLink>}>
            Tens uma entrevista por terminar: <strong>{data.pending.role}</strong>.
          </Alert>
        </div>
      ) : null}
      <div className="grid gap-5 lg:grid-cols-3">
        <Panel title="Progresso profissional" className="lg:col-span-2">
          <Meter label="Passos concluídos" value={done} max={data.steps.length} text={`${done} de ${data.steps.length}`} />
          <ul className="mt-5 divide-y divide-line">
            {data.steps.map((step) => (
              <li key={step.label}>
                <Link href={step.href} className="flex items-center gap-3 py-3 hover:text-electric">
                  {step.done ? <CircleCheck aria-hidden className="size-5 shrink-0 text-electric" /> : <Circle aria-hidden className="size-5 shrink-0 text-muted" />}
                  <span className={step.done ? "text-muted" : "font-medium"}>{step.label}</span>
                  <span className="sr-only">{step.done ? "(concluído)" : "(por fazer)"}</span>
                </Link>
              </li>
            ))}
          </ul>
        </Panel>
        <Panel title="Subscrição" action={<Link href="/subscricao" className="text-sm font-semibold text-electric hover:underline">Gerir</Link>}>
          <p className="text-2xl font-bold text-navy">{PLANS[user.plan].name}</p>
          <p className="mt-1 mb-6 text-sm text-muted">
            {user.subscription && isLive(user.subscription) && user.subscription.currentPeriodEnd
              ? `${user.subscription.cancelAt ? "Termina" : "Renova"} a ${formatDate(user.subscription.cancelAt ?? user.subscription.currentPeriodEnd)}`
              : user.plan !== "free" && user.grantedUntil
                ? `Acesso oferecido até ${formatDate(user.grantedUntil)}`
                : "Sem custos nem data de fim"}
          </p>
          <div className="space-y-5">
            <Meter label="CVs guardados" value={data.cvs.length} max={PLANS[user.plan].limits.cvs} text={`${data.cvs.length} de ${PLANS[user.plan].limits.cvs}`} />
            {data.quota.limit ? <Meter label="Simulações este mês" value={data.quota.used} max={data.quota.limit} text={`${data.quota.used} de ${data.quota.limit}`} /> : null}
          </div>
        </Panel>
        <Panel title="Ferramentas" className="lg:col-span-3">
          <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {tools.map(({ href, icon: Icon, name, text }) => (
              <li key={name}>
                <Link href={href} className="flex h-full items-start gap-3 rounded-control border border-line p-4 transition-colors hover:border-electric">
                  <Icon aria-hidden className="mt-0.5 size-5 shrink-0 text-electric" />
                  <span><span className="block font-semibold text-navy">{name}</span><span className="text-sm text-muted">{text}</span></span>
                </Link>
              </li>
            ))}
          </ul>
        </Panel>
        <Panel title="Atividade recente" className={data.scores.length ? "lg:col-span-2" : "lg:col-span-3"}>
          {data.activity.length ? (
            <ul className="divide-y divide-line">
              {data.activity.map((a) => (
                <li key={a.id}>
                  <Link href={a.href} className="flex flex-wrap items-baseline justify-between gap-x-4 py-3 hover:text-electric">
                    <span className="min-w-0"><span className="font-medium break-words">{a.title}</span> <span className="text-sm text-muted">{a.detail}</span></span>
                    <span className="text-sm text-muted tabular-nums">{formatShortDate(a.at)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-muted">Ainda não há atividade. Os teus CVs e entrevistas aparecem aqui.</p>
          )}
        </Panel>
        {data.scores.length ? (
          <Panel>
            <BarChart title="Últimas simulações" unit={["ponto", "pontos"]} max={100} data={data.scores.map((s) => ({ label: formatShortDate(s.at), value: s.score, detail: `${s.role}, ${formatShortDate(s.at)}` }))} />
          </Panel>
        ) : null}
        <section className="lg:col-span-3">
          <h2 className="mt-3 text-lg font-bold">Em desenvolvimento</h2>
          <p className="mt-1 text-muted">{ROADMAP.map((r) => r.name).join(", ")}. Aparecem aqui quando estiverem prontos a usar.</p>
        </section>
      </div>
    </>
  );
}
