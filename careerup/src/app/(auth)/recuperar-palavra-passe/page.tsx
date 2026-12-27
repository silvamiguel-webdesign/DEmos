import Link from "next/link";
import { ActionForm, Field } from "@/components/ui/form";
import { requestPasswordReset } from "@/modules/auth/actions";

export const metadata = { title: "Recuperar palavra-passe" };

export default function ForgotPage() {
  return (
    <>
      <h1 className="text-2xl font-bold">Recuperar palavra-passe</h1>
      <p className="mt-2 mb-6 text-muted">Indica o email da tua conta e enviamos uma ligação para definires outra.</p>
      <ActionForm action={requestPasswordReset} submit="Enviar ligação" pendingLabel="A enviar…" fullWidth hideOnSuccess>
        <Field name="email" label="Email" type="email" autoComplete="email" required />
      </ActionForm>
      <p className="mt-6 text-sm"><Link href="/entrar" className="text-electric hover:underline">Voltar a entrar</Link></p>
    </>
  );
}
