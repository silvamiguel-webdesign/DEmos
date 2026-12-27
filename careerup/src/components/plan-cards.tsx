import { Check } from "lucide-react";
import type { ReactNode } from "react";
import { formatPrice, PLAN_LIST, type PlanId } from "@/config/plans";
import { cn } from "@/lib/cn";
import { Badge } from "./ui/display";

/** Usado na página inicial e na área de subscrição. Só muda a ação de cada plano. */
export function PlanCards({ current, action }: { current?: PlanId; action: (plan: PlanId) => ReactNode }) {
  return (
    <div className="grid items-stretch gap-5 md:grid-cols-3">
      {PLAN_LIST.map((plan) => (
        <article key={plan.id} aria-label={`Plano ${plan.name}`} className={cn("flex flex-col rounded-panel border bg-white p-6", plan.id === current ? "border-electric" : "border-line")}>
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-xl font-bold">{plan.name}</h3>
            {plan.id === current ? <Badge tone="info">Plano atual</Badge> : null}
          </div>
          <p className="mt-4 flex items-baseline gap-1.5 text-navy">
            <span className="text-4xl font-bold tracking-tight">{formatPrice(plan.priceCents)}</span>
            <span className="text-muted">/mês</span>
          </p>
          <p className="mt-3 text-muted">{plan.summary}</p>
          <ul className="mt-6 mb-8 space-y-3">
            {plan.features.map((f) => (
              <li key={f} className="flex gap-2.5"><Check aria-hidden className="mt-1 size-4 shrink-0 text-electric" />{f}</li>
            ))}
          </ul>
          <div className="mt-auto">{action(plan.id)}</div>
        </article>
      ))}
    </div>
  );
}
