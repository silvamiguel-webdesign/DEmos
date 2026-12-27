import "server-only";
import { and, desc, eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { cvAnalyses, cvs } from "@/db/schema";

const isId = (id: string) => z.uuid().safeParse(id).success;

export const listCvs = (userId: string) =>
  db.select().from(cvs).where(eq(cvs.userId, userId)).orderBy(desc(cvs.updatedAt));

/** Só devolve o CV se pertencer ao utilizador. */
export async function findCv(userId: string, id: string) {
  if (!isId(id)) return null;
  const [cv] = await db.select().from(cvs).where(and(eq(cvs.id, id), eq(cvs.userId, userId)));
  return cv ?? null;
}

export async function latestAnalysis(userId: string, cvId: string) {
  const [row] = await db
    .select()
    .from(cvAnalyses)
    .where(and(eq(cvAnalyses.cvId, cvId), eq(cvAnalyses.userId, userId)))
    .orderBy(desc(cvAnalyses.createdAt))
    .limit(1);
  return row ?? null;
}
