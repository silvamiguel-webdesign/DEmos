import Link from "next/link";
import { notFound } from "next/navigation";
import { ResourceBody } from "@/components/app/resource-body";
import { ButtonLink } from "@/components/ui/button";
import { EmptyState, PageHeader } from "@/components/ui/display";
import { requireUser } from "@/modules/auth/session";
import { readResource } from "@/modules/resources/queries";

export const metadata = { title: "Recurso" };

export default async function ResourcePage({ params }: PageProps<"/recursos/[slug]">) {
  const user = await requireUser();
  const resource = await readResource((await params).slug, user.plan);
  if (!resource) notFound();
  return (
    <>
      <Link href="/recursos" className="text-sm text-electric hover:underline">Recursos</Link>
      <div className="mt-1"><PageHeader title={resource.title} description={resource.summary} /></div>
      {resource.body ? (
        <ResourceBody category={resource.category} body={resource.body} />
      ) : (
        <EmptyState title="Este recurso faz parte do Premium" action={<ButtonLink href="/subscricao">Ver planos</ButtonLink>}>
          O Premium dá acesso a toda a biblioteca, aos restantes modelos de CV e ao simulador de entrevistas.
        </EmptyState>
      )}
    </>
  );
}
