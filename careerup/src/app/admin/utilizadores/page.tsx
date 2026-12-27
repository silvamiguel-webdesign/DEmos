import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge, PageHeader, Pagination } from "@/components/ui/display";
import { inputClass } from "@/components/ui/form";
import { PLANS } from "@/config/plans";
import { formatShortDate, plural } from "@/lib/format";
import { PAGE_SIZE, searchUsers } from "@/modules/admin/queries";
import { requireAdmin } from "@/modules/auth/session";
import { effectivePlan } from "@/modules/billing/entitlements";

export default async function AdminUsersPage({ searchParams }: PageProps<"/admin/utilizadores">) {
  await requireAdmin();
  const params = await searchParams;
  const q = typeof params.q === "string" ? params.q.trim().slice(0, 100) : "";
  const page = Math.max(1, Math.min(100_000, Number.parseInt(String(params.pagina ?? "1"), 10) || 1));
  const { rows, total } = await searchUsers(q, page);
  return (
    <>
      <PageHeader title="Utilizadores" description={plural(total, "conta", "contas")} />
      <form className="mb-6 flex max-w-lg gap-3">
        <input type="search" name="q" defaultValue={q} aria-label="Procurar por nome ou email" placeholder="Nome ou email" className={inputClass} />
        <Button type="submit" variant="navy">Procurar</Button>
      </form>
      {rows.length ? (
        <div className="overflow-x-auto rounded-panel border border-line">
          <table className="w-full min-w-[640px] text-left">
            <thead className="bg-surface text-sm text-muted"><tr><th className="px-5 py-3 font-medium">Nome</th><th className="px-5 py-3 font-medium">Plano</th><th className="px-5 py-3 font-medium">Registo</th><th className="px-5 py-3 font-medium">Estado</th></tr></thead>
            <tbody>
              {rows.map(({ user, subscription }) => (
                <tr key={user.id} className="border-t border-line">
                  <td className="px-5 py-3"><Link href={`/admin/utilizadores/${user.id}`} className="font-semibold text-navy hover:text-electric">{user.name}</Link><span className="block text-sm text-muted">{user.email}</span></td>
                  <td className="px-5 py-3">{PLANS[effectivePlan(user, subscription)].name}</td>
                  <td className="px-5 py-3 tabular-nums">{formatShortDate(user.createdAt)}</td>
                  <td className="px-5 py-3">{user.suspendedAt ? <Badge tone="bad">Suspensa</Badge> : user.role === "admin" ? <Badge tone="info">Administração</Badge> : user.emailVerifiedAt ? "Ativa" : "Email por confirmar"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : <p className="text-muted">Nenhuma conta corresponde a esta pesquisa.</p>}
      <Pagination page={page} total={total} size={PAGE_SIZE} href={(p) => `/admin/utilizadores?${new URLSearchParams({ q, pagina: String(p) })}`} />
    </>
  );
}
