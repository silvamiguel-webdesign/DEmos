"use server";
import { and, count, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { PLANS, type PlanId } from "@/config/plans";
import { db } from "@/db";
import { cvAnalyses, cvs, users } from "@/db/schema";
import type { ActionState } from "@/lib/action-state";
import { AiError } from "@/modules/ai/client";
import { requireUser } from "@/modules/auth/session";
import { confirmUsage, QuotaError, releaseUsage, reserveUsage } from "@/modules/billing/quota";
import { analyseCv } from "./analysis";
import { findCv } from "./queries";
import { cvCompleteness, cvUpdateSchema, emptyCv, type CvData } from "./schema";

/** Cria o CV dentro do limite do plano, mesmo com pedidos simultâneos. */
async function insertCv(userId: string, plan: PlanId, values: { title: string; template?: "essencial"; data: CvData }) {
  return db.transaction(async (tx) => {
    await tx.select({ id: users.id }).from(users).where(eq(users.id, userId)).for("update");
    const [row] = await tx.select({ n: count() }).from(cvs).where(eq(cvs.userId, userId));
    if ((row?.n ?? 0) >= PLANS[plan].limits.cvs) return null;
    const [cv] = await tx.insert(cvs).values({ userId, ...values }).returning({ id: cvs.id });
    return cv!.id;
  });
}

const limitMessage = (plan: PlanId) =>
  plan === "free"
    ? "O plano Gratuito inclui 1 CV. Com o Premium podes guardar até 50."
    : `Atingiste o limite de ${PLANS[plan].limits.cvs} CVs. Elimina um para criar outro.`;

export async function createCv(): Promise<ActionState> {
  const user = await requireUser();
  const id = await insertCv(user.id, user.plan, {
    title: user.targetRole ? `CV ${user.targetRole}` : "O meu CV",
    data: emptyCv({ fullName: user.name, email: user.email, headline: user.targetRole ?? "" }),
  });
  if (!id) return { message: limitMessage(user.plan) };
  redirect(`/cv/${id}`);
}

export async function duplicateCv(id: string): Promise<ActionState> {
  const user = await requireUser();
  const source = await findCv(user.id, id);
  if (!source) return { message: "CV não encontrado." };
  const copy = await insertCv(user.id, user.plan, { title: `${source.title} (cópia)`.slice(0, 120), data: source.data });
  if (!copy) return { message: limitMessage(user.plan) };
  if (PLANS[user.plan].templates.includes(source.template)) {
    await db.update(cvs).set({ template: source.template }).where(eq(cvs.id, copy));
  }
  revalidatePath("/cv");
  return { ok: true };
}

export async function deleteCv(id: string): Promise<ActionState> {
  const user = await requireUser();
  if (!z.uuid().safeParse(id).success) return { message: "CV não encontrado." };
  await db.delete(cvs).where(and(eq(cvs.id, id), eq(cvs.userId, user.id)));
  revalidatePath("/cv");
  return { ok: true };
}

export async function saveCv(id: string, input: unknown): Promise<ActionState> {
  const user = await requireUser();
  const parsed = cvUpdateSchema.safeParse(input);
  if (!parsed.success) return { message: parsed.error.issues[0]?.message ?? "Dados inválidos." };
  const current = await findCv(user.id, id);
  if (!current) return { message: "Este CV já não existe." };

  // Só se pode escolher um modelo do plano. Um modelo já guardado mantém-se (ver allowedTemplate).
  const { template } = parsed.data;
  if (template !== current.template && !PLANS[user.plan].templates.includes(template)) {
    return { message: "Esse modelo está disponível no plano Premium." };
  }
  await db
    .update(cvs)
    .set({ ...parsed.data, updatedAt: new Date() })
    .where(and(eq(cvs.id, id), eq(cvs.userId, user.id)));
  return { ok: true };
}

export async function requestAnalysis(id: string, _prev: ActionState, form: FormData): Promise<ActionState> {
  const user = await requireUser();
  const role = z.string().trim().min(2).max(120).safeParse(form.get("targetRole"));
  if (!role.success) return { errors: { targetRole: "Indica a função pretendida." } };
  const cv = await findCv(user.id, id);
  if (!cv) return { message: "CV não encontrado." };
  if (cvCompleteness(cv.data) < 40) {
    return { message: "O CV ainda tem pouca informação para analisar. Preenche o resumo e a experiência primeiro." };
  }

  let usageId: string | undefined;
  try {
    usageId = await reserveUsage(user.id, user.plan, "cv_analysis");
    const { result, ...tokens } = await analyseCv(cv.data, role.data);
    await db.insert(cvAnalyses).values({ userId: user.id, cvId: cv.id, targetRole: role.data, result });
    await confirmUsage(usageId, tokens);
  } catch (error) {
    if (usageId) await releaseUsage(usageId);
    if (error instanceof AiError || error instanceof QuotaError) return { message: error.message };
    throw error;
  }
  revalidatePath(`/cv/${id}/analise`);
  return { ok: true };
}
