import Link from "next/link";
import type { ReactNode } from "react";
import { Logo } from "@/components/logo";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col bg-surface">
      <header className="px-5 py-6 sm:px-8"><Link href="/" aria-label="CareerUp, página inicial"><Logo /></Link></header>
      <main id="conteudo" className="flex flex-1 items-start justify-center px-4 pt-4 pb-16 sm:pt-12">
        <div className="w-full max-w-md rounded-panel border border-line bg-white p-6 sm:p-8">{children}</div>
      </main>
    </div>
  );
}
