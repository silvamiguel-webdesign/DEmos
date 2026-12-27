import type { ReactNode } from "react";
import { env } from "@/config/env";

export function LegalPage({ title, updated, children }: { title: string; updated: string; children: ReactNode }) {
  return (
    <article className="mx-auto max-w-3xl px-5 py-14 sm:py-20 [&_a]:text-electric [&_a]:underline [&_h2]:mt-10 [&_h2]:mb-3 [&_h2]:text-xl [&_h2]:font-bold [&_li]:mt-1.5 [&_p]:mt-3 [&_ul]:mt-3 [&_ul]:list-disc [&_ul]:pl-5">
      <h1 className="text-4xl font-bold">{title}</h1>
      <p className="text-muted">Última atualização: {updated}</p>
      {children}
    </article>
  );
}

/** Identificação do prestador, obrigatória por lei. Vem das variáveis de ambiente. */
export function Provider() {
  const e = env();
  if (!e.LEGAL_NAME) return <p><strong>Os dados de identificação do prestador ainda não foram publicados.</strong></p>;
  return (
    <p>
      {e.LEGAL_NAME}{e.LEGAL_TAX_ID ? `, NIF ${e.LEGAL_TAX_ID}` : ""}{e.LEGAL_ADDRESS ? `, ${e.LEGAL_ADDRESS}` : ""}
      {e.CONTACT_EMAIL ? <>. Contacto: <a href={`mailto:${e.CONTACT_EMAIL}`}>{e.CONTACT_EMAIL}</a></> : null}.
    </p>
  );
}
