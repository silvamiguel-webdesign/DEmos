/** Fonte única para preços, permissões e limites. Usado no servidor e na interface. */
export const PLAN_IDS = ["free", "premium", "pro"] as const;
export type PlanId = (typeof PLAN_IDS)[number];
export type PaidPlanId = Exclude<PlanId, "free">;

export const CV_TEMPLATE_IDS = ["essencial", "executivo", "lateral", "compacto"] as const;
export type CvTemplateId = (typeof CV_TEMPLATE_IDS)[number];

export type AiFeature = "interview" | "cv_analysis";

export type Plan = {
  id: PlanId;
  name: string;
  priceCents: number;
  summary: string;
  limits: { cvs: number; monthly: Record<AiFeature, number> };
  templates: readonly CvTemplateId[];
  features: string[];
};

export const PLANS: Record<PlanId, Plan> = {
  free: {
    id: "free",
    name: "Gratuito",
    priceCents: 0,
    summary: "Para criar o primeiro CV e conhecer a plataforma.",
    limits: { cvs: 1, monthly: { interview: 0, cv_analysis: 0 } },
    templates: ["essencial"],
    features: ["1 CV guardado", "Modelo Essencial", "Exportação em PDF sem marca de água", "Recursos básicos"],
  },
  premium: {
    id: "premium",
    name: "Premium",
    priceCents: 799,
    summary: "Para quem está à procura de emprego agora.",
    limits: { cvs: 50, monthly: { interview: 10, cv_analysis: 0 } },
    templates: CV_TEMPLATE_IDS,
    features: [
      "Todos os modelos de CV",
      "Até 50 CVs, para adaptar a cada vaga",
      "10 simulações de entrevista por mês",
      "Avaliação de cada resposta",
      "Biblioteca de recursos completa",
    ],
  },
  pro: {
    id: "pro",
    name: "Pro",
    priceCents: 1299,
    summary: "Para preparar várias candidaturas em simultâneo.",
    limits: { cvs: 50, monthly: { interview: 30, cv_analysis: 10 } },
    templates: CV_TEMPLATE_IDS,
    features: ["Tudo o que está no Premium", "30 simulações de entrevista por mês", "10 análises avançadas de CV por mês"],
  },
};

export const PLAN_LIST = PLAN_IDS.map((id) => PLANS[id]);

export function planRank(id: PlanId) {
  return PLAN_IDS.indexOf(id);
}

export function formatPrice(cents: number) {
  return cents === 0 ? "0 €" : `${(cents / 100).toFixed(2).replace(".", ",")} €`;
}

export const includesPlan = (plan: PlanId, required: PlanId) => planRank(plan) >= planRank(required);

/** Um CV num modelo que o plano já não inclui é apresentado no modelo Essencial. */
export function allowedTemplate(plan: PlanId, template: CvTemplateId): CvTemplateId {
  return PLANS[plan].templates.includes(template) ? template : "essencial";
}
