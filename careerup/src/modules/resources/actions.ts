"use server";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/db";
import { adminActions, resources } from "@/db/schema";
import { invalid, textValues, type ActionState } from "@/lib/action-state";
import { requireAdmin } from "@/modules/auth/session";
import { findResource } from "./queries";
import { resourceSchema, slugify } from "./schema";

const FIELDS = ["title", "category", "summary", "body", "access"];
const GONE = "Este recurso já não existe.";

async function record(adminId: string, action: string, title: string) {
  await db.insert(adminActions).values({ adminId, action, detail: { title } });
  revalidatePath("/", "layout");
}

export async function createResource(_prev: ActionState, form: FormData): Promise<ActionState> {
  const admin = await requireAdmin();
  const values = textValues(form, ...FIELDS);
  const parsed = resourceSchema.safeParse(values);
  if (!parsed.success) return invalid(parsed.error, values);

  const base = slugify(parsed.data.title);
  let id: string | undefined;
  for (let n = 1; !id && n <= 20; n++) {
    const [row] = await db
      .insert(resources)
      .values({ ...parsed.data, slug: n === 1 ? base : `${base}-${n}` })
      .onConflictDoNothing({ target: resources.slug })
      .returning({ id: resources.id });
    id = row?.id;
  }
  if (!id) return { message: "Já existem demasiados recursos com este título. Escolhe outro.", values };
  await record(admin.id, "resource_create", parsed.data.title);
  redirect(`/admin/recursos/${id}`);
}

/** O endereço não muda com o título, para não partir ligações já partilhadas. */
export async function updateResource(id: string, _prev: ActionState, form: FormData): Promise<ActionState> {
  const admin = await requireAdmin();
  const values = textValues(form, ...FIELDS);
  const parsed = resourceSchema.safeParse(values);
  if (!parsed.success) return invalid(parsed.error, values);
  if (!(await findResource(id))) return { message: GONE, values };
  await db.update(resources).set({ ...parsed.data, updatedAt: new Date() }).where(eq(resources.id, id));
  await record(admin.id, "resource_update", parsed.data.title);
  return { ok: true, message: "Recurso guardado.", values };
}

export async function setPublished(id: string, published: boolean): Promise<ActionState> {
  const admin = await requireAdmin();
  const resource = await findResource(id);
  if (!resource) return { message: GONE };
  await db.update(resources).set({ published }).where(eq(resources.id, id));
  await record(admin.id, published ? "resource_publish" : "resource_unpublish", resource.title);
  return { ok: true };
}

export async function deleteResource(id: string): Promise<ActionState> {
  const admin = await requireAdmin();
  const resource = await findResource(id);
  if (!resource) return { message: GONE };
  await db.delete(resources).where(eq(resources.id, id));
  await record(admin.id, "resource_delete", resource.title);
  redirect("/admin/recursos");
}
