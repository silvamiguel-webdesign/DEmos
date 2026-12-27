import { describe, expect, it, vi } from "vitest";
vi.mock("@/modules/ai/client", () => ({ AiError: class extends Error {}, generateStructured: vi.fn() }));
import { allowedTemplate, formatPrice, PLANS } from "@/config/plans";
import { hashPassword, verifyPassword } from "@/modules/auth/password";
import { effectivePlan } from "@/modules/billing/entitlements";
import { withoutContacts } from "@/modules/cv/analysis";
import { EXAMPLE_CV } from "@/modules/cv/example";
import { renderCvPdf } from "@/modules/cv/pdf/render";
import { cvCompleteness, cvDataSchema, emptyCv } from "@/modules/cv/schema";
import { combineEvaluation } from "@/modules/interviews/service";

const none = { grantedPlan: null, grantedUntil: null };
const future = new Date(Date.now() + 1e8);
const past = new Date(Date.now() - 1e8);

describe("plano efetivo", () => {
  it.each([
    ["active", "pro"], ["trialing", "pro"], ["past_due", "pro"], ["unpaid", "free"], ["canceled", "free"], ["incomplete", "free"],
  ])("subscrição %s dá %s", (status, expected) => {
    expect(effectivePlan(none, { plan: "pro", status })).toBe(expected);
  });
  it("usa o melhor entre o pago e o oferecido", () => {
    expect(effectivePlan({ grantedPlan: "pro", grantedUntil: future }, { plan: "premium", status: "active" })).toBe("pro");
    expect(effectivePlan({ grantedPlan: "premium", grantedUntil: future }, { plan: "pro", status: "active" })).toBe("pro");
  });
  it("ignora acesso oferecido já expirado", () => {
    expect(effectivePlan({ grantedPlan: "pro", grantedUntil: past }, null)).toBe("free");
  });
});

describe("planos", () => {
  it("mantém os preços acordados", () => {
    expect([PLANS.free, PLANS.premium, PLANS.pro].map((p) => formatPrice(p.priceCents))).toEqual(["0 €", "7,99 €", "12,99 €"]);
  });
  it("o Gratuito só apresenta o modelo Essencial", () => {
    expect(allowedTemplate("free", "lateral")).toBe("essencial");
    expect(allowedTemplate("premium", "lateral")).toBe("lateral");
  });
});

it("a palavra-passe é verificada e tem sal único", async () => {
  const [a, b] = await Promise.all([hashPassword("uma frase secreta"), hashPassword("uma frase secreta")]);
  expect(a).not.toBe(b);
  expect(await verifyPassword("uma frase secreta", a)).toBe(true);
  expect(await verifyPassword("outra coisa", a)).toBe(false);
});

describe("CV", () => {
  it("calcula o preenchimento", () => {
    expect(cvCompleteness(emptyCv())).toBe(0);
    expect(cvCompleteness(EXAMPLE_CV)).toBe(100);
  });
  it("recusa textos acima do limite", () => {
    expect(cvDataSchema.safeParse({ ...emptyCv(), summary: "a".repeat(3001) }).success).toBe(false);
  });
  it("retira nome e contactos antes da análise", () => {
    const sent = JSON.stringify(withoutContacts(EXAMPLE_CV));
    for (const v of [EXAMPLE_CV.personal.fullName, EXAMPLE_CV.personal.email, EXAMPLE_CV.personal.phone, EXAMPLE_CV.personal.linkedin]) expect(sent).not.toContain(v);
  });
  it.each(["essencial", "executivo", "lateral", "compacto"] as const)("gera o PDF no modelo %s, vazio e muito longo", async (t) => {
    const long = { ...EXAMPLE_CV, experience: Array.from({ length: 20 }, () => ({ ...EXAMPLE_CV.experience[0]!, description: "Uma linha de texto\n".repeat(12) })) };
    for (const cv of [emptyCv(), long]) expect((await renderCvPdf(cv, t)).subarray(0, 5).toString()).toBe("%PDF-");
  });
});

describe("nota da entrevista", () => {
  const answer = (position: number, score: number) => ({ position, score, strengths: [], improvements: [], suggestion: "" });
  const report = { summary: "", priorities: [] };
  const item = (position: number, text: string | null) => ({ position, question: "?", answer: text });
  it("faz a média e conta as perguntas sem resposta como 0", () => {
    const r = combineEvaluation([item(1, "a"), item(2, null)], { answers: [answer(1, 8)], report });
    expect(r.score).toBe(40);
  });
  it("limita notas fora da escala", () => {
    expect(combineEvaluation([item(1, "a")], { answers: [answer(1, 99)], report }).score).toBe(100);
  });
  it("falha se faltar a avaliação de uma resposta", () => {
    expect(() => combineEvaluation([item(1, "a"), item(2, "b")], { answers: [answer(1, 8)], report })).toThrow();
  });
});
