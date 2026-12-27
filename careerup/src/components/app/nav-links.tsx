"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { CreditCard, Settings, ShieldCheck } from "lucide-react";
import { APP_NAV, type NavItem } from "@/config/navigation";
import { cn } from "@/lib/cn";

const ACCOUNT: NavItem[] = [
  { href: "/subscricao", label: "Subscrição", icon: CreditCard },
  { href: "/definicoes", label: "Definições", icon: Settings },
];

export function NavLinks({ admin, layout }: { admin: boolean; layout: "side" | "bottom" }) {
  const path = usePathname();
  const items = [...APP_NAV, ...(layout === "side" ? ACCOUNT : ACCOUNT.slice(1)), ...(admin && layout === "side" ? [{ href: "/admin", label: "Administração", icon: ShieldCheck }] : [])];
  return (
    <ul className={layout === "side" ? "space-y-1" : "grid grid-cols-5"}>
      {items.map(({ href, label, icon: Icon }) => {
        const active = path === href || path.startsWith(`${href}/`);
        return (
          <li key={href}>
            <Link
              href={href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex items-center transition-colors",
                layout === "side"
                  ? "gap-3 rounded-control px-3 py-2.5 font-medium"
                  : "min-h-14 flex-col justify-center gap-1 px-0.5 text-[11px] font-medium",
                active ? (layout === "side" ? "bg-white/12 text-white" : "text-white") : "text-white/70 hover:text-white",
              )}
            >
              <Icon aria-hidden className={cn("size-5 shrink-0", active && "text-[#7fa3ff]")} />
              {label}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
