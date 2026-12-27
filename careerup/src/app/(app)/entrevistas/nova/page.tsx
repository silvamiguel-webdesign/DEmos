import Link from "next/link";
import { redirect } from "next/navigation";
import { PageHeader, Panel } from "@/components/ui/display";
import { ActionForm, Field, SelectField, TextareaField } from "@/components/ui/form";
import { features } from "@/config/env";
import { requireUser } from "@/modules/auth/session";
import { quotaStatus } from "@/modules/billing/quota";
import { startInterview } from "@/modules/interviews/actions";
import { FOCUSES, LEVELS } from "@/modules/interviews/schema";

export const metadata = { title: "Nova simulação" };
export const maxDuration = 220;

const options = (list: readonly string[]) => list.map((v) => ({ value: v, label: v }));

export default async function NewInterviewPage() {
  const user = await requireUser();
  const quota = await quotaStatus(user.id, user.plan, "interview");
  if (!quota.remaining || !features.ai()) redirect("/entrevistas");
  return (
    <div className="max-w-2xl">
      <Link href="/entrevistas" className="text-sm text-electric hover:underline">Entrevistas</Link>
      <div className="mt-1"><PageHeader title="Nova simulação" description="Quanto mais concreto fores, mais as perguntas se aproximam da entrevista real." /></div>
      <Panel>
        <ActionForm action={startInterview} submit="Começar simulação" pendingLabel="A preparar as perguntas, pode demorar um minuto…">
          <Field name="role" label="Profissão ou função" placeholder="Ex.: Técnico de apoio ao cliente" defaultValue={user.targetRole ?? ""} />
          <div className="grid gap-5 sm:grid-cols-2">
            <SelectField name="level" label="Nível" options={options(LEVELS)} defaultValue="Júnior" />
            <SelectField name="focus" label="Tipo de entrevista" options={options(FOCUSES)} defaultValue="Mista" />
          </div>
          <TextareaField name="jobDescription" label="Anúncio de emprego (opcional)" rows={7} maxLength={6000} hint="Cola o texto do anúncio para teres perguntas ligadas aos requisitos." />
        </ActionForm>
      </Panel>
    </div>
  );
}
