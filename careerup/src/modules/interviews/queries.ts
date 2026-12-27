import "server-only";
import { and, asc, desc, eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { interviewQuestions, interviews } from "@/db/schema";

export const listInterviews = (userId: string) =>
  db.select().from(interviews).where(eq(interviews.userId, userId)).orderBy(desc(interviews.createdAt)).limit(100);

export async function findInterview(userId: string, id: string) {
  if (!z.uuid().safeParse(id).success) return null;
  const [interview] = await db.select().from(interviews).where(and(eq(interviews.id, id), eq(interviews.userId, userId)));
  if (!interview) return null;
  const questions = await db
    .select()
    .from(interviewQuestions)
    .where(eq(interviewQuestions.interviewId, id))
    .orderBy(asc(interviewQuestions.position));
  return { ...interview, questions };
}
