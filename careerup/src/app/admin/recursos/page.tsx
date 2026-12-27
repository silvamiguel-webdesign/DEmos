import Link from "next/link";
import { ButtonLink } from "@/components/ui/button";
import { Badge, PageHeader } from "@/components/ui/display";
import { formatShortDate, plural } from "@/lib/format";
import { requireAdmin } from "@/modules/auth/session";
import { listAll } from "@/modules/resources/queries";
import { CATEGORIES } from "@/modules/resources/schema";

export default async function AdminResourcesPage() {
  await requireAdmin();
  const items = await listAll();
  return (
    <>
      <PageHeader title="Recursos" description={plural(items.length, "recurso", "recursos")} action={<ButtonLink href="/admin/recursos/novo">Novo recurso</ButtonLink>} />
      {items.length ? (
        <div className="overflow-x-auto rounded-panel border border-line">
          <table className="w-full min-w-[640px] text-left">
            <thead className="bg-surface text-sm text-muted"><tr><th className="px-5 py-3 font-medium">Título</th><th className="px-5 py-3 font-medium">Acesso</th><th className="px-5 py-3 font-medium">Editado</th><th className="px-5 py-3 font-medium">Estado</th></tr></thead>
            <tbody>
              {items.map((r) => (
                <tr key={r.id} className="border-t border-line">
                  <td className="px-5 py-3"><Link href={`/admin/recursos/${r.id}`} className="font-semibold text-navy hover:text-electric">{r.title}</Link><span className="block text-sm text-muted">{CATEGORIES[r.category].name}</span></td>
                  <td className="px-5 py-3">{r.access === "free" ? "Todas as contas" : "Premium e Pro"}</td>
                  <td className="px-5 py-3 tabular-nums">{formatShortDate(r.updatedAt)}</td>
                  <td className="px-5 py-3">{r.published ? <Badge tone="good">Publicado</Badge> : <Badge>Rascunho</Badge>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : <p className="text-muted">Ainda não há recursos. Cria o primeiro ou corre o comando npm run content:seed para carregar a biblioteca inicial.</p>}
    </>
  );
}
