import { CircleAlert, CircleCheck, Info } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

const TONES = {
  info: "bg-electric-soft text-navy",
  good: "bg-good-soft text-good",
  warn: "bg-warn-soft text-warn",
  bad: "bg-bad-soft text-bad",
  neutral: "bg-surface text-muted",
};
type Tone = keyof typeof TONES;

export function Alert({ tone = "info", children, action }: { tone?: Tone; children: ReactNode; action?: ReactNode }) {
  const Icon = tone === "good" ? CircleCheck : tone === "info" || tone === "neutral" ? Info : CircleAlert;
  return (
    <div role={tone === "bad" ? "alert" : "status"} className={cn("flex flex-wrap items-center gap-x-4 gap-y-3 rounded-control px-4 py-3 text-sm", TONES[tone])}>
      <div className="flex min-w-0 flex-1 basis-60 items-start gap-2.5">
        <Icon aria-hidden className="mt-px size-[18px] shrink-0" />
        <div className="min-w-0">{children}</div>
      </div>
      {action}
    </div>
  );
}

export function Badge({ tone = "neutral", children }: { tone?: Tone; children: ReactNode }) {
  return <span className={cn("inline-flex items-center rounded-md px-2 py-0.5 text-sm font-medium whitespace-nowrap", TONES[tone])}>{children}</span>;
}

export function Panel({ title, action, children, className }: { title?: string; action?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={cn("rounded-panel border border-line bg-white p-5 sm:p-6", className)}>
      {title ? (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-bold">{title}</h2>
          {action}
        </div>
      ) : null}
      {children}
    </section>
  );
}

export function PageHeader({ title, description, action }: { title: string; description?: ReactNode; action?: ReactNode }) {
  return (
    <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div className="max-w-2xl">
        <h1 className="text-3xl font-bold break-words">{title}</h1>
        {description ? <p className="mt-2 text-muted">{description}</p> : null}
      </div>
      {action}
    </header>
  );
}

export function EmptyState({ title, children, action }: { title: string; children: ReactNode; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-start gap-4 rounded-panel border border-dashed border-line p-6 sm:p-10">
      <div className="max-w-xl">
        <h2 className="text-xl font-bold">{title}</h2>
        <p className="mt-2 text-muted">{children}</p>
      </div>
      {action}
    </div>
  );
}

export function Meter({ label, value, max, text }: { label: string; value: number; max: number; text: string }) {
  const pct = max > 0 ? Math.min(100, (value / max) * 100) : 0;
  return (
    <div>
      <div className="mb-1.5 flex justify-between gap-3 text-sm">
        <span className="text-ink">{label}</span>
        <span className="text-muted tabular-nums">{text}</span>
      </div>
      <div role="meter" aria-label={label} aria-valuemin={0} aria-valuemax={max} aria-valuenow={value} aria-valuetext={text} className="h-2 rounded-full bg-electric-soft">
        <div className="h-full rounded-full bg-electric" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

export function List({ items, className }: { items: string[]; className?: string }) {
  return (
    <ul className={cn("list-disc space-y-1.5 pl-5 marker:text-electric", className)}>
      {items.map((item, i) => <li key={i}>{item}</li>)}
    </ul>
  );
}

export function Pagination({ page, total, size, href }: { page: number; total: number; size: number; href: (page: number) => string }) {
  const pages = Math.max(1, Math.ceil(total / size));
  if (pages === 1) return null;
  return (
    <nav aria-label="Páginas" className="mt-5 flex items-center gap-4 text-sm">
      {page > 1 ? <a className="font-semibold text-electric hover:underline" href={href(page - 1)}>Anterior</a> : null}
      <span className="text-muted">Página {page} de {pages}</span>
      {page < pages ? <a className="font-semibold text-electric hover:underline" href={href(page + 1)}>Seguinte</a> : null}
    </nav>
  );
}
