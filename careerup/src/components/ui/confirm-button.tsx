"use client";
import { useRef, useState, useTransition, type ComponentProps } from "react";
import type { ActionState } from "@/lib/action-state";
import { Alert } from "./display";
import { Button } from "./button";

type Look = Pick<ComponentProps<typeof Button>, "variant" | "size">;

/** Botão que corre uma ação sem formulário e mostra o erro, se houver. */
export function ActionButton({ action, children, pendingLabel, ...look }: Look & { action: () => Promise<ActionState>; children: string; pendingLabel?: string }) {
  const [pending, start] = useTransition();
  const [result, setResult] = useState<ActionState>({});
  return (
    <div className="flex flex-col items-start gap-2">
      <Button {...look} disabled={pending} onClick={() => start(async () => setResult((await action()) ?? {}))}>
        {pending ? (pendingLabel ?? "Um momento…") : children}
      </Button>
      {result.message ? <p role="status" className={result.ok ? "text-sm text-good" : "max-w-xs text-sm text-bad"}>{result.message}</p> : null}
    </div>
  );
}

type ConfirmProps = Look & { action: () => Promise<ActionState>; label: string; title: string; description: string; confirm: string };

/** Para ações que não se podem desfazer: pede confirmação antes. */
export function ConfirmButton({ action, label, title, description, confirm, variant = "outline", size }: ConfirmProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [pending, start] = useTransition();
  const [error, setError] = useState<string>();
  return (
    <>
      <Button variant={variant} size={size} onClick={() => dialog.current?.showModal()}>{label}</Button>
      <dialog ref={dialog} aria-label={title} className="m-auto w-[min(28rem,calc(100vw-2rem))] rounded-panel p-6 text-left text-ink">
        <h2 className="text-xl font-bold">{title}</h2>
        <p className="mt-2 text-muted">{description}</p>
        {error ? <div className="mt-4"><Alert tone="bad">{error}</Alert></div> : null}
        <div className="mt-6 flex flex-wrap justify-end gap-3">
          <Button variant="outline" onClick={() => dialog.current?.close()}>Voltar</Button>
          <Button
            variant="danger"
            disabled={pending}
            onClick={() =>
              start(async () => {
                const result = (await action()) ?? {};
                if (result.message) setError(result.message);
                else dialog.current?.close();
              })
            }
          >
            {pending ? "Um momento…" : confirm}
          </Button>
        </div>
      </dialog>
    </>
  );
}
