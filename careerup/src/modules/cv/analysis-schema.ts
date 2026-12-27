import { z } from "zod";

export const cvAnalysisSchema = z.object({
  score: z.number().describe("Adequação do CV à função, de 0 a 100."),
  summary: z.string().describe("Duas ou três frases com a apreciação geral."),
  strengths: z.array(z.string()).describe("Até 4 pontos fortes concretos."),
  issues: z
    .array(z.object({ section: z.string(), problem: z.string(), suggestion: z.string() }))
    .describe("Até 6 problemas, do mais importante para o menos importante."),
  missingKeywords: z.array(z.string()).describe("Termos habituais nesta função que não aparecem no CV."),
  rewrites: z
    .array(z.object({ original: z.string(), improved: z.string() }))
    .describe("Até 3 frases do CV reescritas."),
});
export type CvAnalysis = z.infer<typeof cvAnalysisSchema>;
