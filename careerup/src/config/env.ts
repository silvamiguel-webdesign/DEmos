import "server-only";
import { z } from "zod";

const optional = z.string().trim().optional().transform((v) => v || undefined);

const schema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  DATABASE_URL: z.string().min(1, "DATABASE_URL em falta. Copia .env.example para .env."),
  APP_URL: z.url().default("http://localhost:3000").transform((u) => u.replace(/\/$/, "")),
  LEGAL_NAME: optional,
  LEGAL_TAX_ID: optional,
  LEGAL_ADDRESS: optional,
  CONTACT_EMAIL: optional,
  SMTP_URL: optional,
  EMAIL_FROM: optional,
  STRIPE_SECRET_KEY: optional,
  STRIPE_WEBHOOK_SECRET: optional,
  STRIPE_PRICE_PREMIUM: optional,
  STRIPE_PRICE_PRO: optional,
  STRIPE_PORTAL_CONFIGURATION: optional,
  STRIPE_API_BASE: optional, // apenas para testes contra o stripe-mock
  ANTHROPIC_API_KEY: optional,
  AI_MODEL: optional,
});

type Env = z.infer<typeof schema>;
let cached: Env | undefined;

/** Lida ao primeiro uso, para que a compilação não exija as variáveis de produção. */
export function env(): Env {
  if (!cached) {
    const parsed = schema.safeParse(process.env);
    if (!parsed.success) {
      throw new Error(`Configuração inválida:\n${z.prettifyError(parsed.error)}`);
    }
    cached = parsed.data;
  }
  return cached;
}

export const features: Record<"ai" | "billing" | "email" | "emailUsable" | "legal", () => boolean> = {
  ai: () => Boolean(env().ANTHROPIC_API_KEY),
  billing: () => {
    const e = env();
    return Boolean(e.STRIPE_SECRET_KEY && e.STRIPE_WEBHOOK_SECRET && e.STRIPE_PRICE_PREMIUM && e.STRIPE_PRICE_PRO);
  },
  email: () => Boolean(env().SMTP_URL && env().EMAIL_FROM),
  /** Em desenvolvimento os emails aparecem na consola, por isso contam como ativos. */
  emailUsable: () => features.email() || env().NODE_ENV !== "production",
  legal: () => {
    const e = env();
    return Boolean(e.LEGAL_NAME && e.LEGAL_TAX_ID && e.LEGAL_ADDRESS && e.CONTACT_EMAIL);
  },
};
