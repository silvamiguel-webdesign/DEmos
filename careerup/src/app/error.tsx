"use client";
import { Button } from "@/components/ui/button";

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main id="conteudo" className="mx-auto flex min-h-[70dvh] max-w-xl flex-col items-start justify-center gap-5 px-5">
      <h1 className="text-3xl font-bold">Algo correu mal do nosso lado</h1>
      <p className="text-muted">
        Tenta de novo. Se continuar, contacta-nos{error.digest ? <> e indica o código <strong>{error.digest}</strong></> : null}.
      </p>
      <Button onClick={reset}>Tentar de novo</Button>
    </main>
  );
}
