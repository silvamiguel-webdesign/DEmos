import { ButtonLink } from "@/components/ui/button";
import { Logo } from "@/components/logo";

export const metadata = { title: "Página não encontrada" };

export default function NotFound() {
  return (
    <main id="conteudo" className="mx-auto flex min-h-dvh max-w-xl flex-col items-start justify-center gap-5 px-5">
      <Logo />
      <h1 className="text-4xl font-bold">Não encontrámos esta página</h1>
      <p className="text-muted">O endereço pode estar errado, ou o conteúdo já ter sido eliminado.</p>
      <ButtonLink href="/">Ir para o início</ButtonLink>
    </main>
  );
}
