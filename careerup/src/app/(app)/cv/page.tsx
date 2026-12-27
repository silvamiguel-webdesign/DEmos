import Link from "next/link";
import { ActionButton, ConfirmButton } from "@/components/ui/confirm-button";
import { ButtonAnchor, ButtonLink } from "@/components/ui/button";
import { Alert, EmptyState, Meter, PageHeader } from "@/components/ui/display";
import { allowedTemplate, PLANS } from "@/config/plans";
import { formatDate } from "@/lib/format";
import { requireUser } from "@/modules/auth/session";
import { createCv, deleteCv, duplicateCv } from "@/modules/cv/actions";
import { listCvs } from "@/modules/cv/queries";
import { cvCompleteness, TEMPLATE_INFO } from "@/modules/cv/schema";

export const metadata = { title: "Currículos" };

export default async function CvListPage() {
  const user = await requireUser();
  const cvs = await listCvs(user.id);
  const full = cvs.length >= PLANS[user.plan].limits.cvs;
  return (
    <>
      <PageHeader
        title="Currículos"
        description="Guarda uma versão para cada tipo de vaga e exporta em PDF."
        action={cvs.length && !full ? <ActionButton action={createCv} pendingLabel="A criar…">Criar CV</ActionButton> : undefined}
      />
      {full && user.plan === "free" ? (
        <div className="mb-6">
          <Alert tone="info" action={<ButtonLink href="/subscricao" size="sm">Ver planos</ButtonLink>}>
            O plano Gratuito inclui 1 CV. Com o Premium podes guardar versões diferentes e usar todos os modelos.
          </Alert>
        </div>
      ) : null}
      {!cvs.length ? (
        <EmptyState title="Ainda não tens nenhum CV" action={<ActionButton action={createCv} pendingLabel="A criar…">Criar o primeiro CV</ActionButton>}>
          Preenches os teus dados uma vez e o documento é formatado automaticamente. As alterações ficam guardadas enquanto escreves.
        </EmptyState>
      ) : (
        <ul className="space-y-4">
          {cvs.map((cv) => {
            const pct = cvCompleteness(cv.data);
            return (
              <li key={cv.id} className="grid items-center gap-5 rounded-panel border border-line p-5 md:grid-cols-[minmax(0,1fr)_180px_auto]">
                <div className="min-w-0">
                  <h2 className="text-lg font-bold break-words"><Link href={`/cv/${cv.id}`} className="hover:text-electric">{cv.title}</Link></h2>
                  <p className="text-sm text-muted">Modelo {TEMPLATE_INFO[allowedTemplate(user.plan, cv.template)].name}, editado a {formatDate(cv.updatedAt)}</p>
                </div>
                <Meter label="Preenchido" value={pct} max={100} text={`${pct}%`} />
                <div className="flex flex-wrap items-start gap-2">
                  <ButtonLink href={`/cv/${cv.id}`} variant="navy" size="sm">Editar</ButtonLink>
                  <ButtonAnchor href={`/api/cv/${cv.id}/pdf?descarregar`} variant="outline" size="sm">PDF</ButtonAnchor>
                  {!full ? <ActionButton action={duplicateCv.bind(null, cv.id)} variant="outline" size="sm">Duplicar</ActionButton> : null}
                  <ConfirmButton action={deleteCv.bind(null, cv.id)} label="Eliminar" size="sm" title="Eliminar este CV?" description={`"${cv.title}" será eliminado, incluindo as análises. Não é possível recuperar.`} confirm="Eliminar CV" />
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
