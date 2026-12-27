import { ActionForm, Field, SelectField, TextareaField } from "@/components/ui/form";
import type { ActionState } from "@/lib/action-state";
import type { Resource } from "@/db/schema";
import { CATEGORIES, CATEGORY_IDS } from "@/modules/resources/schema";

type Props = { action: (prev: ActionState, form: FormData) => Promise<ActionState>; submit: string; resource?: Resource };

export function ResourceForm({ action, submit, resource }: Props) {
  return (
    <ActionForm action={action} submit={submit}>
      <Field name="title" label="Título" defaultValue={resource?.title} />
      <div className="grid gap-5 sm:grid-cols-2">
        <SelectField name="category" label="Categoria" options={CATEGORY_IDS.map((value) => ({ value, label: CATEGORIES[value].name }))} defaultValue={resource?.category ?? "guia"} />
        <SelectField name="access" label="Quem pode ler" options={[{ value: "premium", label: "Premium e Pro" }, { value: "free", label: "Todas as contas" }]} defaultValue={resource?.access ?? "premium"} />
      </div>
      <Field name="summary" label="Resumo" defaultValue={resource?.summary} hint="Uma frase, visível na lista." />
      <TextareaField name="body" label="Conteúdo" rows={20} defaultValue={resource?.body} hint="Cartas e emails: texto simples, com os espaços a preencher entre parênteses retos, como [nome da empresa]. Guias e portefólio: Markdown (## título, - lista, **negrito**)." />
    </ActionForm>
  );
}
