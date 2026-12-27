import Link from "next/link";
import type { ReactNode } from "react";
import { Logo } from "@/components/logo";
import { requireAdmin } from "@/modules/auth/session";

export const metadata = { title: "Administração", robots: { index: false } };

const NAV = [["/admin", "Resumo"], ["/admin/utilizadores", "Utilizadores"], ["/admin/subscricoes", "Subscrições"], ["/admin/recursos", "Recursos"], ["/painel", "Voltar à aplicação"]] as const;

export default async function AdminLayout({ children }: { children: ReactNode }) {
  await requireAdmin();
  return (
    <>
      <header className="on-navy bg-navy text-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-8 gap-y-3 px-4 py-4 sm:px-8">
          <Link href="/admin" aria-label="CareerUp, administração"><Logo className="text-white" /></Link>
          <nav aria-label="Administração" className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
            {NAV.map(([href, label]) => <Link key={href} href={href} className="text-white/80 hover:text-white">{label}</Link>)}
          </nav>
        </div>
      </header>
      <main id="conteudo" className="mx-auto max-w-6xl px-4 py-8 sm:px-8 sm:py-10">{children}</main>
    </>
  );
}
