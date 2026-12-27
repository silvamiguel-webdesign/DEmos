import Link from "next/link";
import { notFound } from "next/navigation";
import { Score } from "@/components/app/score";
import { ButtonLink } from "@/components/ui/button";
import { Alert, EmptyState, List, PageHeader, Panel } from "@/components/ui/display";
import { ActionForm, Field } from "@/components/ui/form";
import { features } from "@/config/env";
import { formatDate } from "@/lib/format";
import { requireUser } from "@/modules/auth/session";
import { quotaStatus } from "@/modules/billing/quota";
import { requestAnalysis } from "@/modules/cv/actions";
import { findCv, latestAnalysis } from "@/modules/cv/queries";

export const metadata = { title: "Análise de CV" };
export const maxDuration = 220;

export default async function AnalysisPage({ params }: PageProps<"/cv/[id]/analise">) {
  const user = await requireUser();
  const cv = await findCv(user.id, (await params).id);
  if (!cv) notFound();
  const [analysis, quota] = await Promise.all([latestAnalysis(user.id, cv.id), quotaStatus(user.id, user.plan, "cv_analysis")]);
  const r = analysis?.result;
  return (
    <>
      <Link href={`/cv/${cv.id}`} className="text-sm text-electric hover:underline">Voltar a {cv.title}</Link>
      <div className="mt-1"><PageHeader title="Análise avançada" description="Compara o teu CV com a função que procuras e diz-te o que mudar primeiro." /></div>
      {quota.limit === 0 ? (
        <EmptyState title="A análise avançada faz parte do Pro" action={<ButtonLink href="/subscricao">Ver planos</ButtonLink>}>
          Recebes uma nota de adequação, os problemas por ordem de importância, palavras-chave em falta e frases reescritas.
        </EmptyState>
      ) : !features.ai() ? (
        <Alert tone="warn">A análise está temporariamente indisponível.</Alert>
      ) : (
        <Panel>
          <ActionForm action={requestAnalysis.bind(null, cv.id)} submit={analysis ? "Analisar de novo" : "Analisar CV"} pendingLabel="A analisar, pode demorar um minuto…">
            <Field name="targetRole" label="Função pretendida" defaultValue={analysis?.targetRole ?? user.targetRole ?? cv.data.personal.headline} hint={`Restam ${quota.remaining} de ${quota.limit} análises este mês. O teu nome e contactos não são enviados.`} />
          </ActionForm>
        </Panel>
      )}
      {r && analysis ? (
        <div className="mt-6 grid gap-5 lg:grid-cols-3">
          <Panel title="Adequação"><Score value={r.score} label={analysis.targetRole} /><p className="mt-4 text-sm text-muted">Análise de {formatDate(analysis.createdAt)}</p></Panel>
          <Panel title="Apreciação geral" className="lg:col-span-2"><p>{r.summary}</p>{r.strengths.length ? <><h3 className="mt-5 mb-2 font-bold">Pontos fortes</h3><List items={r.strengths} /></> : null}</Panel>
          {r.issues.length ? (
            <Panel title="O que mudar" className="lg:col-span-3">
              <ol className="divide-y divide-line">
                {r.issues.map((x, i) => <li key={i} className="grid gap-x-6 gap-y-1 py-4 first:pt-0 last:pb-0 md:grid-cols-[180px_1fr]"><h3 className="font-bold">{x.section}</h3><div><p>{x.problem}</p><p className="mt-1.5 text-muted">{x.suggestion}</p></div></li>)}
              </ol>
            </Panel>
          ) : null}
          {r.rewrites.length ? (
            <Panel title="Frases reescritas" className="lg:col-span-2">
              <ul className="space-y-5">{r.rewrites.map((x, i) => <li key={i}><p className="text-sm text-muted">Antes: {x.original}</p><p className="mt-1 font-medium">{x.improved}</p></li>)}</ul>
              <p className="mt-5 text-sm text-muted">Substitui o que está entre parênteses retos por dados teus.</p>
            </Panel>
          ) : null}
          {r.missingKeywords.length ? <Panel title="Palavras-chave em falta"><p className="mb-3 text-sm text-muted">Acrescenta só as que forem verdade no teu caso.</p><List items={r.missingKeywords} /></Panel> : null}
          <p className="text-sm text-muted lg:col-span-3">Análise gerada por inteligência artificial. Pode ter erros: usa-a como apoio, não como decisão final.</p>
        </div>
      ) : null}
    </>
  );
}
