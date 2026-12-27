import { allowedTemplate } from "@/config/plans";
import { currentUser } from "@/modules/auth/session";
import { renderCvPdf } from "@/modules/cv/pdf/render";
import { findCv } from "@/modules/cv/queries";

export async function GET(request: Request, { params }: RouteContext<"/api/cv/[id]/pdf">) {
  const user = await currentUser();
  if (!user) return new Response("Sessão terminada", { status: 401 });
  const cv = await findCv(user.id, (await params).id);
  if (!cv) return new Response("CV não encontrado", { status: 404 });

  const pdf = await renderCvPdf(cv.data, allowedTemplate(user.plan, cv.template));
  const download = new URL(request.url).searchParams.has("descarregar");
  const name = `${cv.title.replace(/[\\/:*?"<>|\r\n]/g, " ").trim() || "CV"}.pdf`;
  const ascii = name.normalize("NFD").replace(/[^\x20-\x7e]/g, "");
  return new Response(new Uint8Array(pdf), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `${download ? "attachment" : "inline"}; filename="${ascii}"; filename*=UTF-8''${encodeURIComponent(name)}`,
      "Cache-Control": "private, no-store",
    },
  });
}
