import Link from "next/link";
import { Badge, PageHeader } from "@/components/ui/display";
import { includesPlan } from "@/config/plans";
import { requireUser } from "@/modules/auth/session";
import { listPublished } from "@/modules/resources/queries";
import { CATEGORIES, CATEGORY_IDS } from "@/modules/resources/schema";

export const metadata = { title: "Recursos" };

export default async function ResourcesPage() {
  const user = await requireUser();
  const all = await listPublished();
  return (
    <>
      <PageHeader title="Recursos" description="Modelos para adaptar e guias para consultar quando precisares." />
      {!all.length ? <p className="text-muted">Ainda não há recursos publicados.</p> : null}
      <div className="space-y-10">
        {CATEGORY_IDS.map((id) => {
          const items = all.filter((r) => r.category === id);
          if (!items.length) return null;
          return (
            <section key={id}>
              <h2 className="text-xl font-bold">{CATEGORIES[id].name}</h2>
              <p className="mt-1 text-muted">{CATEGORIES[id].description}</p>
              <ul className="mt-4 divide-y divide-line rounded-panel border border-line">
                {items.map((r) => (
                  <li key={r.id}>
                    <Link href={`/recursos/${r.slug}`} className="group flex items-center justify-between gap-4 px-5 py-4 hover:bg-surface">
                      <span><span className="font-semibold text-navy group-hover:text-electric">{r.title}</span><span className="block text-sm text-muted">{r.summary}</span></span>
                      {includesPlan(user.plan, r.access) ? null : <Badge>Premium</Badge>}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>
    </>
  );
}
