import "server-only";
import { cvCompleteness } from "@/modules/cv/schema";
import { listCvs } from "@/modules/cv/queries";
import { listInterviews } from "@/modules/interviews/queries";
import { quotaStatus } from "@/modules/billing/quota";
import type { CurrentUser } from "@/modules/auth/session";

export async function dashboardData(user: CurrentUser) {
  const [cvs, interviews, quota] = await Promise.all([
    listCvs(user.id),
    listInterviews(user.id),
    quotaStatus(user.id, user.plan, "interview"),
  ]);
  const completed = interviews.filter((i) => i.status === "completed" && i.score !== null);
  const best = Math.max(0, ...cvs.map((cv) => cvCompleteness(cv.data)));

  const activity = [
    ...cvs.map((cv) => ({ id: cv.id, href: `/cv/${cv.id}`, title: cv.title, detail: "Currículo editado", at: cv.updatedAt })),
    ...interviews.map((i) => ({
      id: i.id,
      href: `/entrevistas/${i.id}`,
      title: i.role,
      detail: i.status === "completed" ? `Entrevista avaliada: ${i.score}/100` : "Entrevista por terminar",
      at: i.completedAt ?? i.createdAt,
    })),
  ]
    .sort((a, b) => b.at.getTime() - a.at.getTime())
    .slice(0, 5);

  return {
    cvs,
    quota,
    activity,
    bestCompleteness: best,
    pending: interviews.find((i) => i.status !== "completed") ?? null,
    // Da mais antiga para a mais recente, para mostrar a evolução.
    scores: completed.slice(0, 8).reverse().map((i) => ({ id: i.id, role: i.role, score: i.score!, at: i.completedAt! })),
    steps: [
      { label: "Definir a profissão que procuras", done: Boolean(user.targetRole), href: "/definicoes" },
      { label: "Criar um CV", done: cvs.length > 0, href: "/cv" },
      { label: "Completar o CV", done: best === 100, href: cvs[0] ? `/cv/${cvs[0].id}` : "/cv" },
      { label: "Fazer uma simulação de entrevista", done: completed.length > 0, href: "/entrevistas" },
      { label: "Chegar a 70 pontos numa simulação", done: completed.some((i) => i.score! >= 70), href: "/entrevistas" },
    ],
  };
}
