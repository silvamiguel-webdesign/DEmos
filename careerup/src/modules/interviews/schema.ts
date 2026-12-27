import { z } from "zod";

export const LEVELS = ["Estágio", "Júnior", "Intermédio", "Sénior", "Gestão"] as const;
export const FOCUSES = ["Mista", "Comportamental", "Técnica"] as const;
export const QUESTION_COUNT = 5;
export const ANSWER_MAX = 4000;

export const interviewSetupSchema = z.object({
  role: z.string().trim().min(2, "Indica a profissão ou função.").max(120, "Máximo de 120 caracteres."),
  level: z.enum(LEVELS, "Escolhe o nível."),
  focus: z.enum(FOCUSES, "Escolhe o tipo de entrevista."),
  jobDescription: z.string().trim().max(6000, "Máximo de 6000 caracteres.").optional(),
});
export type InterviewSetup = z.infer<typeof interviewSetupSchema>;

export const questionsSchema = z.object({
  questions: z.array(
    z.object({
      question: z.string(),
      hint: z.string().describe("Uma frase sobre o que o entrevistador procura avaliar."),
    }),
  ),
});

export const evaluationSchema = z.object({
  answers: z.array(
    z.object({
      position: z.number().describe("Número da pergunta."),
      score: z.number().describe("Qualidade da resposta, de 0 a 10."),
      strengths: z.array(z.string()),
      improvements: z.array(z.string()),
      suggestion: z.string().describe("Exemplo de resposta mais forte, a partir do que a pessoa disse."),
    }),
  ),
  report: z.object({
    summary: z.string(),
    priorities: z.array(z.string()).describe("Duas ou três coisas a treinar antes da próxima entrevista."),
  }),
});
type Evaluation = z.infer<typeof evaluationSchema>;
export type AnswerEvaluation = Omit<Evaluation["answers"][number], "position">;
export type InterviewReport = Evaluation["report"];
