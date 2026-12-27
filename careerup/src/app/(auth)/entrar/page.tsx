import Link from "next/link";
import { redirect } from "next/navigation";
import { Alert } from "@/components/ui/display";
import { ActionForm, Field } from "@/components/ui/form";
import { login } from "@/modules/auth/actions";
import { currentUser } from "@/modules/auth/session";

export const metadata = { title: "Entrar" };

export default async function LoginPage({ searchParams }: PageProps<"/entrar">) {
  if (await currentUser()) redirect("/painel");
  const { estado } = await searchParams;
  return (
    <>
      <h1 className="mb-6 text-2xl font-bold">Entrar na CareerUp</h1>
      {estado === "palavra-passe-alterada" ? <div className="mb-5"><Alert tone="good">Palavra-passe alterada. Já podes entrar.</Alert></div> : null}
      <ActionForm action={login} submit="Entrar" pendingLabel="A entrar…" fullWidth>
        <Field name="email" label="Email" type="email" autoComplete="email" required />
        <Field name="password" label="Palavra-passe" type="password" autoComplete="current-password" required />
      </ActionForm>
      <div className="mt-6 flex flex-wrap justify-between gap-3 text-sm">
        <Link href="/recuperar-palavra-passe" className="text-electric hover:underline">Esqueci-me da palavra-passe</Link>
        <Link href="/registar" className="text-electric hover:underline">Criar conta</Link>
      </div>
    </>
  );
}
