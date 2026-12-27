import Link from "next/link";
import { notFound } from "next/navigation";
import { ResourceBody } from "@/components/app/resource-body";
import { ResourceForm } from "@/components/app/resource-form";
import { ActionButton, ConfirmButton } from "@/components/ui/confirm-button";
import { Badge, PageHeader, Panel } from "@/components/ui/display";
import { requireAdmin } from "@/modules/auth/session";
import { deleteResource, setPublished, updateResource } from "@/modules/resources/actions";
import { findResource } from "@/modules/resources/queries";

export default async function EditResourcePage({ params }: PageProps<"/admin/recursos/[id]">) {
  await requireAdmin();
  const r = await findResource((await params).id);
  if (!r) notFound();
  return (
    <>
      <Link href="/admin/recursos" className="text-sm text-electric hover:underline">Recursos</Link>
      <div className="mt-1">
        <PageHeader
          title={r.title}
          description={r.published ? <Badge tone="good">Publicado</Badge> : <Badge>Rascunho</Badge>}
          action={
            <div className="flex flex-wrap gap-3">
              <ActionButton action={setPublished.bind(null, r.id, !r.published)} variant={r.published ? "outline" : "primary"}>{r.published ? "Retirar da biblioteca" : "Publicar"}</ActionButton>
              <ConfirmButton action={deleteResource.bind(null, r.id)} label="Eliminar" title="Eliminar este recurso?" description="Deixa de estar disponível para todos e não é possível recuperar. Para o esconder, retira-o da biblioteca." confirm="Eliminar recurso" />
            </div>
          }
        />
      </div>
      <Panel className="max-w-3xl"><ResourceForm action={updateResource.bind(null, r.id)} submit="Guardar alterações" resource={r} /></Panel>
      <h2 className="mt-10 mb-5 text-2xl font-bold">Pré-visualização do que está guardado</h2>
      <ResourceBody category={r.category} body={r.body} />
    </>
  );
}
