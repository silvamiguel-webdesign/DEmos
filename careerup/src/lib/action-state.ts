import type { z } from "zod";

/** Resultado comum a todos os formulários. */
export type ActionState = {
  ok?: boolean;
  message?: string;
  errors?: Record<string, string>;
  /** Valores a repor no formulário depois de um erro (nunca palavras-passe). */
  values?: Record<string, string>;
};

export function invalid(error: z.ZodError, values?: Record<string, string>): ActionState {
  const errors: Record<string, string> = {};
  for (const issue of error.issues) errors[issue.path.join(".")] ??= issue.message;
  return { ok: false, errors, values };
}

export function textValues(form: FormData, ...keys: string[]) {
  return Object.fromEntries(keys.map((k) => [k, String(form.get(k) ?? "")]));
}
