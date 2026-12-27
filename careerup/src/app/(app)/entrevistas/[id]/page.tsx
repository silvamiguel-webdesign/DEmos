import Link from "next/link";
import { notFound } from "next/navigation";
import { InterviewRunner } from "@/components/app/interview-runner";
import { Score } from "@/components/app/score";
import { ButtonLink } from "@/components/ui/button";
import { List, PageHeader, Panel } from "@/components/ui/display";
import { requireUser } from "@/modules/auth/session";
import { findInterview } from "@/modules/interviews/queries";

export const metadata = { title: "Entrevista" };
export const maxDuration = 220;

export default async function InterviewPage({ params }: PageProps<"/entrevistas/[id]">) {
  const user = await requireUser();
  const interview = await findInterview(user.id, (await params).id);
  if (!interview) notFound();
  const back = <Link href="/entrevistas" className="text-sm text-electric hover:underline">Entrevistas</Link>;
  const description = `${interview.level}, entrevista ${interview.focus.toLowerCase()}`;

  if (interview.status !== "completed" || !interview.report) {
    return (
      <div className="max-w-3xl">
        {back}
        <div className="mt-1"><PageHeader title={interview.role} description={description} /></div>
        <InterviewRunner id={interview.id} questions={interview.questions.map((q) => ({ position: q.position, question: q.question, hint: q.hint, answer: q.answer ?? "" }))} />
      </div>
    );
  }
  return (
    <>
      {back}
      <div className="mt-1"><PageHeader title={interview.role} description={description} action={<ButtonLink href="/entrevistas/nova">Nova simulação</ButtonLink>} /></div>
      <div className="grid gap-5 lg:grid-cols-3">
        <Panel title="Resultado"><Score value={interview.score ?? 0} label="Média das respostas" /></Panel>
        <Panel title="Avaliação geral" className="lg:col-span-2">
          <p>{interview.report.summary}</p>
          {interview.report.priorities.length ? <><h3 className="mt-5 mb-2 font-bold">Treina primeiro</h3><List items={interview.report.priorities} /></> : null}
        </Panel>
      </div>
      <h2 className="mt-10 mb-4 text-2xl font-bold">Resposta a resposta</h2>
      <ol className="space-y-5">
        {interview.questions.map((q) => (
          <li key={q.id} className="rounded-panel border border-line p-5 sm:p-6">
            <div className="flex items-start justify-between gap-5">
              <h3 className="text-lg font-bold">{q.position}. {q.question}</h3>
              <span className="shrink-0 font-bold text-navy tabular-nums">{q.evaluation?.score ?? 0}/10</span>
            </div>
            {q.answer?.trim() ? <p className="mt-3 whitespace-pre-line break-words text-muted">{q.answer}</p> : null}
            {q.evaluation ? (
              <div className="mt-5 grid gap-6 border-t border-line pt-5 md:grid-cols-2">
                {q.evaluation.strengths.length ? <div><h4 className="mb-2 font-bold text-navy">O que resultou</h4><List items={q.evaluation.strengths} /></div> : null}
                {q.evaluation.improvements.length ? <div><h4 className="mb-2 font-bold text-navy">O que melhorar</h4><List items={q.evaluation.improvements} /></div> : null}
                {q.evaluation.suggestion ? <div className="rounded-control bg-surface p-4 md:col-span-2"><h4 className="mb-1.5 font-bold text-navy">Uma versão mais forte</h4><p className="whitespace-pre-line">{q.evaluation.suggestion}</p></div> : null}
              </div>
            ) : null}
          </li>
        ))}
      </ol>
      <p className="mt-6 text-sm text-muted">Avaliação gerada por inteligência artificial. Pode ter erros: usa-a como treino, não como previsão do resultado de uma entrevista.</p>
    </>
  );
}
