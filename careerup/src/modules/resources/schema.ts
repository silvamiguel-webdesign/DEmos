import { z } from "zod";

export const CATEGORY_IDS = ["carta", "email", "guia", "portefolio"] as const;
export type ResourceCategory = (typeof CATEGORY_IDS)[number];

export const CATEGORIES: Record<ResourceCategory, { name: string; description: string }> = {
  carta: { name: "Cartas de apresentação", description: "Para responder a anúncios, mudar de área ou começar sem experiência." },
  email: { name: "Emails profissionais", description: "Da candidatura ao agradecimento depois da entrevista." },
  guia: { name: "Guias", description: "Passos concretos para organizar a procura de emprego." },
  portefolio: { name: "Portefólio", description: "Estruturas para mostrares o teu trabalho." },
};

/** Cartas e emails são textos com espaços [assim] para preencher. O resto é texto formatado (Markdown). */
export const isFillable = (category: ResourceCategory) => category === "carta" || category === "email";

export const resourceSchema = z.object({
  title: z.string().trim().min(3, "Indica um título.").max(120, "Máximo de 120 caracteres."),
  category: z.enum(CATEGORY_IDS, "Escolhe a categoria."),
  summary: z.string().trim().min(10, "Escreve um resumo com pelo menos 10 caracteres.").max(240, "Máximo de 240 caracteres."),
  body: z.string().trim().min(20, "O conteúdo é demasiado curto.").max(40_000, "Máximo de 40 000 caracteres."),
  access: z.enum(["free", "premium"], "Escolhe quem pode ler."),
});

export function slugify(title: string) {
  return title.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 80).replace(/-$/, "") || "recurso";
}

const SPACE = /\[([^\][\n]{1,80})\]/g;

/** Espaços por preencher, sem repetições, pela ordem em que aparecem. */
export const placeholders = (text: string) => [...new Set([...text.matchAll(SPACE)].map((m) => m[1]!))];

export const fill = (text: string, values: Record<string, string>) =>
  text.replace(SPACE, (whole, name: string) => values[name]?.trim() || whole);
