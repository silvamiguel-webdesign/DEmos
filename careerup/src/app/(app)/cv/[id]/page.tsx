import { notFound } from "next/navigation";
import { CvEditor } from "@/components/app/cv-editor";
import { requireUser } from "@/modules/auth/session";
import { findCv } from "@/modules/cv/queries";

export const metadata = { title: "Editar CV" };

export default async function CvEditPage({ params }: PageProps<"/cv/[id]">) {
  const user = await requireUser();
  const cv = await findCv(user.id, (await params).id);
  if (!cv) notFound();
  return <CvEditor key={cv.id} id={cv.id} plan={user.plan} initial={{ title: cv.title, template: cv.template, data: cv.data }} />;
}
