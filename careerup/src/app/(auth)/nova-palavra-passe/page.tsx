import { ActionForm, Field } from "@/components/ui/form";
import { resetPassword } from "@/modules/auth/actions";

export const metadata = { title: "Nova palavra-passe", referrer: "no-referrer" as const };

export default async function ResetPage({ searchParams }: PageProps<"/nova-palavra-passe">) {
  const { token } = await searchParams;
  return (
    <>
      <h1 className="mb-6 text-2xl font-bold">Definir nova palavra-passe</h1>
      <ActionForm action={resetPassword} submit="Guardar palavra-passe" fullWidth>
        <input type="hidden" name="token" value={String(token ?? "")} />
        <Field name="password" label="Nova palavra-passe" type="password" autoComplete="new-password" hint="Pelo menos 10 caracteres." required />
      </ActionForm>
    </>
  );
}
