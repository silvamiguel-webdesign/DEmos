import Link from "next/link";
import type { ReactNode } from "react";
import { NavLinks } from "@/components/app/nav-links";
import { Logo } from "@/components/logo";
import { ActionButton } from "@/components/ui/confirm-button";
import { Alert } from "@/components/ui/display";
import { features } from "@/config/env";
import { PLANS } from "@/config/plans";
import { logout, resendVerification } from "@/modules/auth/actions";
import { requireUser } from "@/modules/auth/session";

export default async function AppLayout({ children }: { children: ReactNode }) {
  const user = await requireUser();
  const admin = user.role === "admin";
  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[248px_minmax(0,1fr)]">
      <aside className="on-navy sticky top-0 hidden h-dvh flex-col bg-navy p-5 text-white lg:flex">
        <Link href="/painel" aria-label="CareerUp, painel" className="mb-8 px-3"><Logo className="text-white" /></Link>
        <nav aria-label="Principal"><NavLinks admin={admin} layout="side" /></nav>
        <div className="mt-auto border-t border-white/15 px-3 pt-5">
          <p className="truncate font-semibold">{user.name}</p>
          <p className="text-sm text-white/70">Plano {PLANS[user.plan].name}</p>
          <form action={logout}><button className="mt-3 text-sm text-white/80 underline-offset-4 hover:text-white hover:underline">Terminar sessão</button></form>
        </div>
      </aside>
      <header className="on-navy flex items-center justify-between gap-4 bg-navy px-4 py-3 text-white lg:hidden">
        <Link href="/painel" aria-label="CareerUp, painel"><Logo className="text-white" /></Link>
        <div className="flex gap-4 text-sm">
          {admin ? <Link href="/admin" className="hover:underline">Administração</Link> : null}
          <form action={logout}><button className="hover:underline">Sair</button></form>
        </div>
      </header>
      <main id="conteudo" className="min-w-0 px-4 pt-7 pb-28 sm:px-8 lg:px-10 lg:pt-10 lg:pb-16">
        <div className="mx-auto max-w-6xl">
          {!user.emailVerifiedAt && features.emailUsable() ? (
            <div className="mb-7">
              <Alert tone="info" action={<ActionButton action={resendVerification} variant="outline" size="sm">Reenviar email</ActionButton>}>
                Confirma o teu email em <strong className="break-all">{user.email}</strong>, para poderes recuperar a conta se precisares.
              </Alert>
            </div>
          ) : null}
          {children}
        </div>
      </main>
      <nav aria-label="Principal" className="on-navy fixed inset-x-0 bottom-0 z-20 bg-navy pb-[env(safe-area-inset-bottom)] lg:hidden"><NavLinks admin={admin} layout="bottom" /></nav>
    </div>
  );
}
