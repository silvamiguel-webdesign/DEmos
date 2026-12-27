import Link from "next/link";
import { ActionForm } from "@/components/ui/form";
import { verifyEmail } from "@/modules/auth/actions";

export const metadata = { title: "Confirmar email", referrer: "no-referrer" as const };

// A confirmação exige um clique: alguns programas de email abrem as ligações sozinhos.
export default async function VerifyPage({ searchParams }: PageProps<"/verificar-email">) {
  const { token } = await searchParams;
  return (
    <>
      <h1 className="text-2xl font-bold">Confirmar email</h1>
      <p className="mt-2 mb-6 text-muted">Falta um passo para confirmares que este email é teu.</p>
      <ActionForm action={verifyEmail} submit="Confirmar email" pendingLabel="A confirmar…" fullWidth hideOnSuccess>
        <input type="hidden" name="token" value={String(token ?? "")} />
      </ActionForm>
      <p className="mt-6 text-sm"><Link href="/painel" className="text-electric hover:underline">Ir para o painel</Link></p>
    </>
  );
}
