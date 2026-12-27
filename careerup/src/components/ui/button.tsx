import Link from "next/link";
import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

const VARIANTS = {
  primary: "bg-electric text-white hover:bg-electric-dark",
  navy: "bg-navy text-white hover:bg-navy-soft",
  outline: "border border-line bg-white text-navy hover:border-navy",
  ghost: "text-navy hover:bg-surface",
  danger: "bg-bad text-white hover:opacity-90",
  onNavy: "border border-white/35 text-white hover:border-white hover:bg-white/10",
};
type Look = { variant?: keyof typeof VARIANTS; size?: "md" | "sm" };

const look = ({ variant = "primary", size = "md" }: Look, className?: string) =>
  cn(
    "inline-flex items-center justify-center gap-2 rounded-control text-center font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-55",
    size === "md" ? "min-h-11 px-5 py-2" : "min-h-9 px-3 py-1.5 text-sm",
    VARIANTS[variant],
    className,
  );

export function Button({ variant, size, className, type = "button", ...props }: ComponentProps<"button"> & Look) {
  return <button type={type} className={look({ variant, size }, className)} {...props} />;
}
export function ButtonLink({ variant, size, className, ...props }: ComponentProps<typeof Link> & Look) {
  return <Link className={look({ variant, size }, className)} {...props} />;
}
/** Para descargas e endereços externos, que não passam pela navegação do Next.js. */
export function ButtonAnchor({ variant, size, className, ...props }: ComponentProps<"a"> & Look) {
  return <a className={look({ variant, size }, className)} {...props} />;
}
