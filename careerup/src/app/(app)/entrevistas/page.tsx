import Link from "next/link";
import { ConfirmButton } from "@/components/ui/confirm-button";
import { ButtonLink } from "@/components/ui/button";
import { Alert, Badge, EmptyState, PageHeader } from "@/components/ui/display";
import { features } from "@/config/env";
import { formatDate } from "@/lib/format";
import { requireUser } from "@/modules/auth/session";
import { quotaStatus } from "@/modules/billing/quota";
import { deleteInterview } from "@/modules/interviews/actions";
import { listInterviews } from "@/modules/interviews/queries";

export const metadata = { title: "Entrevistas" };

export default async function InterviewsPage() {
  const user = await requireUser();
  const [items, quota] = await Promise.all([listInterviews(user.id), quotaStatus(user.id, user.plan, "interview")]);
  const canStart = quota.remaining > 0 && features.ai();
  return (
    <>
      <PageHeader
        title="Entrevistas"
        description={quota.limit ? `Restam ${quota.remaining} de ${quota.limit} simulações este mês.` : "Treina com perguntas feitas para a profissão que procuras."}
        action={canStart && items.length ? <ButtonLink href="/entrevistas/nova">Nova simulação</ButtonLink> : undefined}
      />
      {quota.limit && !features.ai() ? <div className="mb-6"><Alert tone="warn">O simulador está temporariamente indisponível. As entrevistas já feitas continuam acessíveis.</Alert></div> : null}
      {quota.limit === 0 ? (
        <EmptyState title="O simulador faz parte do Premium" action={<ButtonLink href="/subscricao">Ver planos</ButtonLink>}>
          Indicas a função, respondes a cinco perguntas por escrito e recebes uma avaliação de cada resposta, com sugestões concretas.
        </EmptyState>
      ) : !items.length && canStart ? (
        <EmptyState title="Faz a primeira simulação" action={<ButtonLink href="/entrevistas/nova">Começar</ButtonLink>}>
          São cinco perguntas, ao teu ritmo. As respostas ficam guardadas e podes continuar mais tarde.
        </EmptyState>
      ) : null}
      {items.length ? (
        <ul className="mt-6 divide-y divide-line rounded-panel border border-line">
          {items.map((i) => (
            <li key={i.id} className="flex flex-wrap items-center justify-between gap-4 p-5">
              <div className="min-w-0">
                <h2 className="text-lg font-bold break-words"><Link href={`/entrevistas/${i.id}`} className="hover:text-electric">{i.role}</Link></h2>
                <p className="text-sm text-muted">{i.level}, {i.focus.toLowerCase()}, {formatDate(i.createdAt)}</p>
              </div>
              <div className="flex items-center gap-4">
                {i.status === "completed" ? <span className="font-bold text-navy tabular-nums">{i.score}/100</span> : <Badge tone="warn">Por terminar</Badge>}
                <ConfirmButton action={deleteInterview.bind(null, i.id)} label="Eliminar" size="sm" title="Eliminar esta entrevista?" description="As respostas e a avaliação serão eliminadas. A simulação continua a contar para o limite do mês." confirm="Eliminar entrevista" />
              </div>
            </li>
          ))}
        </ul>
      ) : null}
    </>
  );
}
