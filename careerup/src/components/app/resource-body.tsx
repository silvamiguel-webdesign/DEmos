"use client";
import { useState } from "react";
import Markdown from "react-markdown";
import { Button } from "@/components/ui/button";
import { FieldShell, inputClass } from "@/components/ui/form";
import { fill, isFillable, placeholders, type ResourceCategory } from "@/modules/resources/schema";

/** Preenche os espaços do modelo. O que se escreve aqui não sai do browser. */
function Fillable({ body }: { body: string }) {
  const [values, setValues] = useState<Record<string, string>>({});
  const [copied, setCopied] = useState<"yes" | "no">();
  const names = placeholders(body);
  const text = fill(body, values);
  const left = placeholders(text).length;
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied("yes");
    } catch {
      setCopied("no");
    }
  };
  return (
    <div className="grid items-start gap-8 lg:grid-cols-[300px_minmax(0,1fr)]">
      {names.length ? (
        <form className="space-y-4" onSubmit={(e) => e.preventDefault()}>
          <h2 className="text-lg font-bold">Os teus dados</h2>
          {names.map((name, i) => (
            <FieldShell key={name} id={`espaco-${i}`} label={name.charAt(0).toUpperCase() + name.slice(1)}>
              <input id={`espaco-${i}`} className={inputClass} value={values[name] ?? ""} onChange={(e) => { setCopied(undefined); setValues((v) => ({ ...v, [name]: e.target.value })); }} />
            </FieldShell>
          ))}
        </form>
      ) : null}
      <div className="min-w-0 rounded-panel border border-line p-5 sm:p-8">
        <p data-testid="modelo" className="leading-relaxed break-words whitespace-pre-line">{text}</p>
        <div className="mt-7 flex flex-wrap items-center gap-4 border-t border-line pt-5">
          <Button onClick={copy}>Copiar texto</Button>
          <span role="status" className="text-sm text-muted">
            {copied === "yes" ? "Copiado." : copied === "no" ? "Não foi possível copiar. Seleciona o texto e copia manualmente." : left ? `${left === 1 ? "Falta 1 espaço" : `Faltam ${left} espaços`} por preencher.` : "Pronto a copiar."}
          </span>
        </div>
      </div>
    </div>
  );
}

export function ResourceBody({ category, body }: { category: ResourceCategory; body: string }) {
  if (isFillable(category)) return <Fillable body={body} />;
  return (
    <div className="max-w-3xl leading-relaxed [&_a]:text-electric [&_a]:underline [&_h2]:mt-9 [&_h2]:mb-3 [&_h2]:text-2xl [&_h2]:font-bold [&_h3]:mt-6 [&_h3]:mb-2 [&_h3]:text-lg [&_h3]:font-bold [&_li]:mt-1.5 [&_ol]:mt-3 [&_ol]:list-decimal [&_ol]:pl-6 [&_p]:mt-3 [&_ul]:mt-3 [&_ul]:list-disc [&_ul]:pl-6">
      <Markdown disallowedElements={["img"]}>{body}</Markdown>
    </div>
  );
}
