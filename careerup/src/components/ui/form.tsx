"use client";
import { createContext, useActionState, useContext, useId, type ComponentProps, type ReactNode } from "react";
import type { ActionState } from "@/lib/action-state";
import { cn } from "@/lib/cn";
import { Alert } from "./display";
import { Button } from "./button";

const FormContext = createContext<{ state: ActionState; pending: boolean }>({ state: {}, pending: false });

export const inputClass =
  "w-full rounded-control border border-line bg-white px-3 py-2.5 text-ink placeholder:text-muted/70 hover:border-muted/60 aria-invalid:border-bad";

type Props = {
  action: (prev: ActionState, form: FormData) => Promise<ActionState>;
  submit: string;
  pendingLabel?: string;
  children?: ReactNode;
  className?: string;
  variant?: ComponentProps<typeof Button>["variant"];
  fullWidth?: boolean;
  /** Esconde os campos depois de concluído, deixando só a mensagem. */
  hideOnSuccess?: boolean;
};

/** Formulário ligado a uma ação do servidor: mostra erros, estado de envio e resultado. */
export function ActionForm({ action, submit, pendingLabel, children, className, variant, fullWidth, hideOnSuccess }: Props) {
  const [state, dispatch, pending] = useActionState(action, {});
  const message = state.message ? <Alert tone={state.ok ? "good" : "bad"}>{state.message}</Alert> : null;
  if (state.ok && hideOnSuccess) return message;
  return (
    <FormContext value={{ state, pending }}>
      <form action={dispatch} noValidate className={cn("flex flex-col gap-5", className)}>
        {message}
        {children}
        <Button type="submit" variant={variant} disabled={pending} className={fullWidth ? "w-full" : "self-start"}>
          {pending ? (pendingLabel ?? "A guardar…") : submit}
        </Button>
      </form>
    </FormContext>
  );
}

type FieldProps = { name: string; label: string; hint?: string };

function useField({ name, hint }: { name: string; hint?: string }) {
  const { state } = useContext(FormContext);
  const id = useId();
  const error = state.errors?.[name];
  return {
    id,
    error,
    value: state.values?.[name],
    aria: { "aria-invalid": error ? true : undefined, "aria-describedby": error || hint ? `${id}-note` : undefined },
  };
}

export function FieldShell({ id, label, hint, error, children }: { id: string; label: string; hint?: string; error?: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-semibold text-navy">{label}</label>
      {children}
      {error ? (
        <p id={`${id}-note`} className="text-sm text-bad">{error}</p>
      ) : hint ? (
        <p id={`${id}-note`} className="text-sm text-muted">{hint}</p>
      ) : null}
    </div>
  );
}

export function Field({ name, label, hint, defaultValue, ...props }: FieldProps & ComponentProps<"input">) {
  const f = useField({ name, hint });
  return (
    <FieldShell id={f.id} label={label} hint={hint} error={f.error}>
      <input id={f.id} name={name} defaultValue={f.value ?? defaultValue} className={inputClass} {...f.aria} {...props} />
    </FieldShell>
  );
}

export function TextareaField({ name, label, hint, defaultValue, ...props }: FieldProps & ComponentProps<"textarea">) {
  const f = useField({ name, hint });
  return (
    <FieldShell id={f.id} label={label} hint={hint} error={f.error}>
      <textarea id={f.id} name={name} defaultValue={f.value ?? defaultValue} className={inputClass} {...f.aria} {...props} />
    </FieldShell>
  );
}

export function SelectField({ name, label, hint, options, defaultValue }: FieldProps & { options: readonly { value: string; label: string }[]; defaultValue?: string }) {
  const f = useField({ name, hint });
  const value = f.value ?? defaultValue;
  return (
    <FieldShell id={f.id} label={label} hint={hint} error={f.error}>
      {/* A chave repõe a escolha depois de o React limpar o formulário. */}
      <select key={value} id={f.id} name={name} defaultValue={value} className={inputClass} {...f.aria}>
        {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    </FieldShell>
  );
}

export function CheckboxField({ name, children }: { name: string; children: ReactNode }) {
  const f = useField({ name });
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={f.id} className="flex items-start gap-3 text-sm text-ink">
        <input id={f.id} name={name} type="checkbox" className="mt-0.5 size-5 shrink-0 accent-electric" {...f.aria} />
        <span>{children}</span>
      </label>
      {f.error ? <p id={`${f.id}-note`} className="text-sm text-bad">{f.error}</p> : null}
    </div>
  );
}
