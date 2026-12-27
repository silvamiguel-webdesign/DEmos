import Link from "next/link";
import { ResourceForm } from "@/components/app/resource-form";
import { PageHeader, Panel } from "@/components/ui/display";
import { requireAdmin } from "@/modules/auth/session";
import { createResource } from "@/modules/resources/actions";

export default async function NewResourcePage() {
  await requireAdmin();
  return (
    <div className="max-w-3xl">
      <Link href="/admin/recursos" className="text-sm text-electric hover:underline">Recursos</Link>
      <div className="mt-1"><PageHeader title="Novo recurso" description="Fica como rascunho até o publicares." /></div>
      <Panel><ResourceForm action={createResource} submit="Criar rascunho" /></Panel>
    </div>
  );
}
