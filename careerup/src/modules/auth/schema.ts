import { z } from "zod";

export const emailField = z.string().trim().toLowerCase().max(254).pipe(z.email("Indica um email válido."));
export const passwordField = z
  .string()
  .min(10, "Usa pelo menos 10 caracteres.")
  .max(200, "Usa no máximo 200 caracteres.");

export const registerSchema = z.object({
  name: z.string().trim().min(2, "Indica o teu nome.").max(100, "Nome demasiado longo."),
  email: emailField,
  password: passwordField,
  terms: z.literal("on", "Precisas de aceitar os termos para criar conta."),
});
export const loginSchema = z.object({ email: emailField, password: z.string().min(1, "Indica a palavra-passe.").max(200) });
