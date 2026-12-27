import Link from "next/link";
import { redirect } from "next/navigation";
import { ActionForm, CheckboxField, Field } from "@/components/ui/form";
import { register } from "@/modules/auth/actions";
import { currentUser } from "@/modules/auth/session";

export const metadata = { title: "Criar conta" };

export default async function RegisterPage() {
  if (await currentUser()) redirect("/painel");
  return (
    <>
      <h1 className="text-2xl font-bold">Criar conta gratuita</h1>
      <p className="mt-2 mb-6 text-muted">Não pedimos cartão. Podes criar já o teu primeiro CV.</p>
      <ActionForm action={register} submit="Criar conta" pendingLabel="A criar conta…" fullWidth>
        <Field name="name" label="Nome" autoComplete="name" required />
        <Field name="email" label="Email" type="email" autoComplete="email" required />
        <Field name="password" label="Palavra-passe" type="password" autoComplete="new-password" hint="Pelo menos 10 caracteres." required />
        <CheckboxField name="terms">
          Li e aceito os <Link href="/termos" target="_blank" className="text-electric underline">termos</Link> e tomei conhecimento da{" "}
          <Link href="/privacidade" target="_blank" className="text-electric underline">política de privacidade</Link>.
        </CheckboxField>
      </ActionForm>
      <p className="mt-6 text-sm">Já tens conta? <Link href="/entrar" className="text-electric hover:underline">Entrar</Link></p>
    </>
  );
}
