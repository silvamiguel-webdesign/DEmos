"use server";
import { and, eq, lt, or } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db } from "@/db";
import { interviewQuestions, interviews } from "@/db/schema";
import { invalid, textValues, type ActionState } from "@/lib/action-state";
import { AiError } from "@/modules/ai/client";
import { allowAttempt } from "@/modules/auth/rate-limit";
import { requireUser } from "@/modules/auth/session";
import { confirmUsage, QuotaError, releaseUsage, reserveUsage } from "@/modules/billing/quota";
import { findInterview } from "./queries";
import { ANSWER_MAX, interviewSetupSchema, type InterviewSetup } from "./schema";
import { evaluateInterview, generateQuestions } from "./service";

export async function startInterview(_prev: ActionState, form: FormData): Promise<ActionState> {
  const user = await requireUser();
  const values = textValues(form, "role", "level", "focus", "jobDescription");
  const parsed = interviewSetupSchema.safeParse(values);
  if (!parsed.success) return invalid(parsed.error, values);

  let usageId: string | undefined;
  let interviewId: string;
  try {
    usageId = await reserveUsage(user.id, user.plan, "interview");
    const { questions, ...tokens } = await generateQuestions(parsed.data);
    interviewId = await db.transaction(async (tx) => {
      const [row] = await tx
        .insert(interviews)
        .values({ userId: user.id, ...parsed.data, jobDescription: parsed.data.jobDescription || null })
        .returning({ id: interviews.id });
      await tx
        .insert(interviewQuestions)
        .values(questions.map((q, i) => ({ interviewId: row!.id, position: i + 1, question: q.question, hint: q.hint })));
      return row!.id;
    });
    await confirmUsage(usageId, tokens);
  } catch (error) {
    if (usageId) await releaseUsage(usageId);
    if (error instanceof AiError || error instanceof QuotaError) return { message: error.message, values };
    throw error;
  }
  redirect(`/entrevistas/${interviewId}`);
}

export async function saveAnswer(interviewId: string, position: number, answer: string): Promise<ActionState> {
  const user = await requireUser();
  const text = z.string().max(ANSWER_MAX).safeParse(answer);
  if (!text.success) return { message: `A resposta pode ter até ${ANSWER_MAX} caracteres.` };
  const interview = await findInterview(user.id, interviewId);
  if (!interview) return { message: "Entrevista não encontrada." };
  if (interview.status !== "in_progress") return { message: "Esta entrevista já foi entregue." };
  await db
    .update(interviewQuestions)
    .set({ answer: text.data })
    .where(and(eq(interviewQuestions.interviewId, interviewId), eq(interviewQuestions.position, position)));
  return { ok: true };
}

export async function finishInterview(interviewId: string): Promise<ActionState> {
  const user = await requireUser();
  const interview = await findInterview(user.id, interviewId);
  if (!interview) return { message: "Entrevista não encontrada." };
  if (interview.status === "completed") return { ok: true };
  if (!interview.questions.some((q) => q.answer?.trim())) return { message: "Responde a pelo menos uma pergunta." };
  if (!(await allowAttempt(`evaluate:${user.id}`, 20, 3600))) return { message: "Demasiadas tentativas. Tenta mais tarde." };

  // Só um pedido fica com a avaliação. Uma avaliação interrompida pode ser retomada ao fim de 5 minutos.
  const [claimed] = await db
    .update(interviews)
    .set({ status: "evaluating", evaluatingSince: new Date() })
    .where(
      and(
        eq(interviews.id, interviewId),
        or(
          eq(interviews.status, "in_progress"),
          and(eq(interviews.status, "evaluating"), lt(interviews.evaluatingSince, new Date(Date.now() - 5 * 60_000))),
        ),
      ),
    )
    .returning({ id: interviews.id });
  if (!claimed) return { message: "A avaliação já está em curso. Atualiza a página dentro de um minuto." };

  try {
    const setup = { ...interview, jobDescription: interview.jobDescription ?? undefined } as InterviewSetup;
    const { evaluations, report, score } = await evaluateInterview(setup, interview.questions);
    await db.transaction(async (tx) => {
      for (const { position, evaluation } of evaluations) {
        await tx
          .update(interviewQuestions)
          .set({ evaluation })
          .where(and(eq(interviewQuestions.interviewId, interviewId), eq(interviewQuestions.position, position)));
      }
      await tx
        .update(interviews)
        .set({ status: "completed", report, score, completedAt: new Date(), evaluatingSince: null })
        .where(eq(interviews.id, interviewId));
    });
  } catch (error) {
    await db.update(interviews).set({ status: "in_progress", evaluatingSince: null }).where(eq(interviews.id, interviewId));
    if (error instanceof AiError) return { message: `${error.message} As tuas respostas estão guardadas.` };
    throw error;
  }
  revalidatePath(`/entrevistas/${interviewId}`);
  return { ok: true };
}

export async function deleteInterview(id: string): Promise<ActionState> {
  const user = await requireUser();
  if (!z.uuid().safeParse(id).success) return { message: "Entrevista não encontrada." };
  await db.delete(interviews).where(and(eq(interviews.id, id), eq(interviews.userId, user.id)));
  revalidatePath("/entrevistas");
  return { ok: true };
}
