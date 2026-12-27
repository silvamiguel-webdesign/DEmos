import Link from "next/link";
import { notFound } from "next/navigation";
import { ActionButton, ConfirmButton } from "@/components/ui/confirm-button";
import { PageHeader, Panel } from "@/components/ui/display";
import { ActionForm, Field, SelectField } from "@/components/ui/form";
import { PLANS, type PlanId } from "@/config/plans";
import { formatDate, plural } from "@/lib/format";
import { grantPlan, revokePlan, setSuspended } from "@/modules/admin/actions";
import { userDetail } from "@/modules/admin/queries";
import { requireAdmin } from "@/modules/auth/session";
import { effectivePlan, isLive } from "@/modules/billing/entitlements";

const ACTIONS: Record<string, string> = { suspend: "Conta suspensa", unsuspend: "Conta reativada", grant_plan: "Acesso oferecido", revoke_plan: "Acesso oferecido retirado" };

export default async function AdminUserPage({ params }: PageProps<"/admin/utilizadores/[id]">) {
  const admin = await requireAdmin();
  const data = await userDetail((await params).id);
  if (!data) notFound();
  const { user, subscription: sub, history } = data;
  const granted = user.grantedPlan && user.grantedUntil && user.grantedUntil > new Date();
  const facts: [string, string][] = [
    ["Plano efetivo", PLANS[effectivePlan(user, sub)].name],
    ["Registo", formatDate(user.createdAt)],
    ["Email", user.emailVerifiedAt ? "Confirmado" : "Por confirmar"],
    ["Conteúdo", `${plural(data.cvs, "CV", "CVs")}, ${plural(data.interviews, "entrevista", "entrevistas")}`],
    ["Subscrição Stripe", sub ? `${PLANS[sub.plan].name} (${sub.status})` : "Nenhuma"],
    ["Cliente Stripe", user.stripeCustomerId ?? "Nenhum"],
  ];
  return (
    <>
      <Link href="/admin/utilizadores" className="text-sm text-electric hover:underline">Utilizadores</Link>
      <div className="mt-1"><PageHeader title={user.name} description={user.email} /></div>
      <div className="grid gap-5 lg:grid-cols-2">
        <Panel title="Conta">
          <dl className="divide-y divide-line">{facts.map(([k, v]) => <div key={k} className="flex flex-wrap justify-between gap-x-4 py-2.5"><dt className="text-muted">{k}</dt><dd className="break-all">{v}</dd></div>)}</dl>
        </Panel>
        <Panel title="Oferecer acesso">
          {granted ? (
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <p>{PLANS[user.grantedPlan as PlanId].name} até {formatDate(user.grantedUntil!)}</p>
              <ActionButton action={revokePlan.bind(null, user.id)} variant="outline" size="sm">Retirar</ActionButton>
            </div>
          ) : <p className="mb-5 text-muted">Dá acesso a um plano pago sem cobrança. Não altera a subscrição no Stripe.</p>}
          <ActionForm action={grantPlan.bind(null, user.id)} submit={granted ? "Substituir acesso" : "Oferecer acesso"}>
            <div className="grid gap-4 sm:grid-cols-2">
              <SelectField name="plan" label="Plano" options={[{ value: "premium", label: "Premium" }, { value: "pro", label: "Pro" }]} defaultValue="premium" />
              <Field name="days" label="Dias" type="number" min={1} max={366} defaultValue={30} />
            </div>
          </ActionForm>
        </Panel>
        {user.id !== admin.id ? (
          <Panel title="Acesso à conta">
            {isLive(sub) ? <p className="mb-4 text-warn">Esta conta tem uma subscrição ativa. Suspender não a cancela: fá-lo também no Stripe.</p> : null}
            {user.suspendedAt ? (
              <><p className="mb-4 text-muted">Suspensa desde {formatDate(user.suspendedAt)}.</p><ActionButton action={setSuspended.bind(null, user.id, false)} variant="outline">Reativar conta</ActionButton></>
            ) : (
              <><p className="mb-4 text-muted">A pessoa deixa de conseguir entrar. Os dados mantêm-se.</p><ConfirmButton action={setSuspended.bind(null, user.id, true)} label="Suspender conta" title="Suspender esta conta?" description={`${user.name} perde o acesso de imediato. Podes reativar a conta mais tarde.`} confirm="Suspender" /></>
            )}
          </Panel>
        ) : null}
        <Panel title="Histórico">
          {history.length ? <ul className="divide-y divide-line">{history.map((h) => <li key={h.id} className="py-2.5"><p>{ACTIONS[h.action] ?? h.action}{h.action === "grant_plan" ? `: ${PLANS[h.detail.plan as PlanId]?.name}, ${plural(Number(h.detail.days), "dia", "dias")}` : ""}</p><p className="text-sm text-muted">{formatDate(h.createdAt)}, por {h.admin ?? "conta eliminada"}</p></li>)}</ul> : <p className="text-muted">Sem ações da administração nesta conta.</p>}
        </Panel>
      </div>
    </>
  );
}
