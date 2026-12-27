import { cn } from "@/lib/cn";

/** Três degraus: o último, em azul elétrico, é o próximo passo. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 28 28" aria-hidden className={cn("size-7", className)}>
      <rect x="2" y="18" width="7" height="8" rx="1.5" fill="currentColor" />
      <rect x="10.5" y="11" width="7" height="15" rx="1.5" fill="currentColor" />
      <rect x="19" y="2" width="7" height="24" rx="1.5" fill="#1f5bff" />
    </svg>
  );
}
export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5 text-xl font-bold tracking-tight text-navy", className)}>
      <LogoMark />
      CareerUp
    </span>
  );
}
