"use client";
import { Menu, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

export function MobileMenu({ items }: { items: { href: string; label: string }[] }) {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (!open) return;
    const close = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, [open]);
  const Icon = open ? X : Menu;
  return (
    <div className="md:hidden">
      <button type="button" aria-expanded={open} aria-controls="menu-movel" aria-label={open ? "Fechar menu" : "Abrir menu"} onClick={() => setOpen(!open)} className="-mr-2 grid size-11 place-items-center">
        <Icon aria-hidden />
      </button>
      {open ? (
        <nav id="menu-movel" aria-label="Principal" className="absolute inset-x-0 top-16 border-t border-white/15 bg-navy px-5 py-3 shadow-lg">
          <ul>{items.map((i) => <li key={i.href}><Link href={i.href} onClick={() => setOpen(false)} className="block py-3 text-lg font-medium">{i.label}</Link></li>)}</ul>
        </nav>
      ) : null}
    </div>
  );
}
