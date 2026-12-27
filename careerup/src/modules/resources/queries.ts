import "server-only";
import { and, asc, eq } from "drizzle-orm";
import { z } from "zod";
import { includesPlan, type PlanId } from "@/config/plans";
import { db } from "@/db";
import { resources } from "@/db/schema";

const card = {
  id: resources.id,
  slug: resources.slug,
  title: resources.title,
  category: resources.category,
  summary: resources.summary,
  access: resources.access,
  published: resources.published,
};
const order = [asc(resources.category), asc(resources.title)] as const;

export const listPublished = () => db.select(card).from(resources).where(eq(resources.published, true)).orderBy(...order);
export const listAll = () => db.select({ ...card, updatedAt: resources.updatedAt }).from(resources).orderBy(...order);

/** Se o plano não incluir o recurso, o conteúdo não sai do servidor. */
export async function readResource(slug: string, plan: PlanId) {
  const [row] = await db.select().from(resources).where(and(eq(resources.slug, slug), eq(resources.published, true)));
  if (!row) return null;
  return { ...row, body: includesPlan(plan, row.access) ? row.body : null };
}

export async function findResource(id: string) {
  if (!z.uuid().safeParse(id).success) return null;
  const [row] = await db.select().from(resources).where(eq(resources.id, id));
  return row ?? null;
}
