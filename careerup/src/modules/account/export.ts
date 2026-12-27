import "server-only";
import { eq, inArray } from "drizzle-orm";
import { db } from "@/db";
import { aiUsage, cvAnalyses, cvs, interviewQuestions, interviews } from "@/db/schema";
import type { CurrentUser } from "@/modules/auth/session";

/** Todos os dados do utilizador, para o direito de portabilidade (RGPD, art. 20.º). */
export async function exportUserData(user: CurrentUser) {
  const [userCvs, analyses, userInterviews, usage] = await Promise.all([
    db.select().from(cvs).where(eq(cvs.userId, user.id)),
    db.select().from(cvAnalyses).where(eq(cvAnalyses.userId, user.id)),
    db.select().from(interviews).where(eq(interviews.userId, user.id)),
    db.select().from(aiUsage).where(eq(aiUsage.userId, user.id)),
  ]);
  const ids = userInterviews.map((i) => i.id);
  const questions = ids.length
    ? await db.select().from(interviewQuestions).where(inArray(interviewQuestions.interviewId, ids))
    : [];
  const { subscription, plan, ...profile } = user;
  return {
    exportadoEm: new Date().toISOString(),
    perfil: profile,
    plano: plan,
    subscricao: subscription,
    curriculos: userCvs,
    analisesDeCv: analyses,
    entrevistas: userInterviews.map((i) => ({ ...i, perguntas: questions.filter((q) => q.interviewId === i.id) })),
    utilizacaoDeIa: usage,
  };
}
