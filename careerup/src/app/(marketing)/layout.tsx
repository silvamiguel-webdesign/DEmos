import Link from "next/link";
import type { ReactNode } from "react";
import { Logo } from "@/components/logo";
import { MobileMenu } from "@/components/marketing/mobile-menu";
import { ButtonLink } from "@/components/ui/button";
import { env } from "@/config/env";
import { currentUser } from "@/modules/auth/session";

const NAV = [
  { href: "/#funcionalidades", label: "Funcionalidades" },
  { href: "/#beneficios", label: "Benefícios" },
  { href: "/#planos", label: "Planos" },
  { href: "/#perguntas", label: "Perguntas" },
];

export default async function MarketingLayout({ children }: { children: ReactNode }) {
  const user = await currentUser();
  const { LEGAL_NAME, LEGAL_TAX_ID, LEGAL_ADDRESS, CONTACT_EMAIL } = env();
  const account = user ? [{ href: "/painel", label: "Ir para o painel" }] : [{ href: "/entrar", label: "Entrar" }];
  return (
    <>
      <header className="on-navy sticky top-0 z-30 bg-navy text-white">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-5">
          <Link href="/" aria-label="CareerUp, página inicial"><Logo className="text-white" /></Link>
          <nav aria-label="Principal" className="hidden gap-7 md:flex">
            {NAV.map((n) => <Link key={n.href} href={n.href} className="text-white/80 hover:text-white">{n.label}</Link>)}
          </nav>
          <div className="hidden items-center gap-5 md:flex">
            {user ? <ButtonLink href="/painel" size="sm">Ir para o painel</ButtonLink> : (
              <><Link href="/entrar" className="text-white/80 hover:text-white">Entrar</Link><ButtonLink href="/registar" size="sm">Criar conta</ButtonLink></>
            )}
          </div>
          <MobileMenu items={[...NAV, ...account]} />
        </div>
      </header>
      <main id="conteudo">{children}</main>
      <footer className="on-navy bg-navy-deep text-white/75">
        <div className="mx-auto grid max-w-6xl gap-10 px-5 py-14 sm:grid-cols-2 lg:grid-cols-4">
          <div><Logo className="text-white" /><p className="mt-4 max-w-xs text-sm">CV e preparação para entrevistas, em português de Portugal.</p></div>
          <nav aria-label="Plataforma"><h2 className="mb-3 font-bold tracking-normal text-white">Plataforma</h2><ul className="space-y-2 text-sm">{NAV.map((n) => <li key={n.href}><Link href={n.href} className="hover:text-white">{n.label}</Link></li>)}</ul></nav>
          <div>
            <h2 className="mb-3 font-bold tracking-normal text-white">Contactos</h2>
            <ul className="space-y-2 text-sm">
              {CONTACT_EMAIL ? <li><a href={`mailto:${CONTACT_EMAIL}`} className="break-all hover:text-white">{CONTACT_EMAIL}</a></li> : <li>Contacto disponível brevemente</li>}
              {LEGAL_ADDRESS ? <li>{LEGAL_ADDRESS}</li> : null}
            </ul>
          </div>
          <nav aria-label="Informação legal"><h2 className="mb-3 font-bold tracking-normal text-white">Informação legal</h2>
            <ul className="space-y-2 text-sm">
              <li><Link href="/termos" className="hover:text-white">Termos e condições</Link></li>
              <li><Link href="/privacidade" className="hover:text-white">Política de privacidade</Link></li>
              <li><a href="https://www.livroreclamacoes.pt/inicio" target="_blank" rel="noreferrer" className="hover:text-white">Livro de reclamações</a></li>
            </ul>
          </nav>
        </div>
        <div className="mx-auto max-w-6xl border-t border-white/12 px-5 py-6 text-sm">© {new Date().getFullYear()} {LEGAL_NAME ?? "CareerUp"}{LEGAL_TAX_ID ? `, NIF ${LEGAL_TAX_ID}` : ""}</div>
      </footer>
    </>
  );
}
