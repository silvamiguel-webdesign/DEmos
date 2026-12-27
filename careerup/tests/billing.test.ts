import { eq } from "drizzle-orm";
import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { newUser, testDb } from "./db";

const h = vi.hoisted(() => ({ db: null as unknown as Awaited<ReturnType<typeof import("./db").testDb>>, retrieve: vi.fn() }));
vi.mock("@/db", () => ({ get db() { return h.db; } }));
vi.mock("@/modules/billing/stripe", async (original) => ({
  ...(await original<typeof import("@/modules/billing/stripe")>()),
  stripe: () => ({ subscriptions: { retrieve: h.retrieve } }),
}));

import { aiUsage, stripeEvents, subscriptions, users } from "@/db/schema";
import { confirmUsage, quotaStatus, releaseUsage, reserveUsage } from "@/modules/billing/quota";
import { handleStripeEvent } from "@/modules/billing/sync";

let userId: string;
beforeAll(async () => { h.db = await testDb(); });
beforeEach(async () => {
  h.retrieve.mockReset();
  await h.db.delete(users);
  await h.db.delete(stripeEvents);
  userId = (await h.db.insert(users).values({ ...newUser(), stripeCustomerId: "cus_1" }).returning())[0]!.id;
});

const remote = (id: string, status: string, price: object = { id: "price_premium" }, extra = {}) => ({
  id, status, customer: "cus_1", cancel_at: null, cancel_at_period_end: false, items: { data: [{ price, current_period_end: 2_000_000_000 }] }, ...extra,
});
const event = (id: string, sub: string) => ({ id, type: "customer.subscription.updated", data: { object: { id: sub } } }) as never;
const stored = async () => (await h.db.select().from(subscriptions).where(eq(subscriptions.userId, userId)))[0];

describe("webhook do Stripe", () => {
  it("cria e atualiza a subscrição com o estado lido no Stripe", async () => {
    h.retrieve.mockResolvedValueOnce(remote("sub_1", "active"));
    await handleStripeEvent(event("evt_1", "sub_1"));
    expect(await stored()).toMatchObject({ plan: "premium", status: "active", cancelAt: null });
    h.retrieve.mockResolvedValueOnce(remote("sub_1", "active", { id: "price_pro" }, { cancel_at_period_end: true }));
    await handleStripeEvent(event("evt_2", "sub_1"));
    expect(await stored()).toMatchObject({ plan: "pro", cancelAt: new Date(2_000_000_000_000) });
  });
  it("não processa o mesmo evento duas vezes", async () => {
    h.retrieve.mockResolvedValue(remote("sub_1", "active"));
    await handleStripeEvent(event("evt_1", "sub_1"));
    await handleStripeEvent(event("evt_1", "sub_1"));
    expect(h.retrieve).toHaveBeenCalledTimes(1);
  });
  it("o fim de uma subscrição antiga não retira a nova", async () => {
    h.retrieve.mockResolvedValueOnce(remote("sub_nova", "active"));
    await handleStripeEvent(event("evt_1", "sub_nova"));
    h.retrieve.mockResolvedValueOnce(remote("sub_velha", "canceled"));
    await handleStripeEvent(event("evt_2", "sub_velha"));
    expect(await stored()).toMatchObject({ stripeSubscriptionId: "sub_nova", status: "active" });
  });
  it("reconhece preços antigos pelos metadados e deixa repetir quando não reconhece", async () => {
    h.retrieve.mockResolvedValueOnce(remote("sub_1", "active", { id: "price_antigo", metadata: { careerup_plan: "pro" } }));
    await handleStripeEvent(event("evt_1", "sub_1"));
    expect((await stored())?.plan).toBe("pro");
    h.retrieve.mockResolvedValueOnce(remote("sub_1", "active", { id: "price_estranho", metadata: {} }));
    await expect(handleStripeEvent(event("evt_2", "sub_1"))).rejects.toThrow();
    expect(await h.db.select().from(stripeEvents)).toHaveLength(1);
  });
  it("ignora clientes que já não existem", async () => {
    await h.db.delete(users);
    h.retrieve.mockResolvedValueOnce(remote("sub_1", "canceled"));
    await expect(handleStripeEvent(event("evt_1", "sub_1"))).resolves.toBeUndefined();
  });
});

describe("quotas", () => {
  it("o Gratuito não tem simulações", async () => {
    await expect(reserveUsage(userId, "free", "interview")).rejects.toThrow("não inclui");
  });
  it("pedidos simultâneos não passam o limite", async () => {
    const results = await Promise.allSettled(Array.from({ length: 14 }, () => reserveUsage(userId, "premium", "interview")));
    expect(results.filter((r) => r.status === "fulfilled")).toHaveLength(10);
  });
  it("uma falha devolve a utilização; um sucesso conta", async () => {
    await releaseUsage(await reserveUsage(userId, "pro", "cv_analysis"));
    expect((await quotaStatus(userId, "pro", "cv_analysis")).used).toBe(0);
    await confirmUsage(await reserveUsage(userId, "pro", "cv_analysis"), { inputTokens: 1, outputTokens: 2 });
    expect(await quotaStatus(userId, "pro", "cv_analysis")).toEqual({ limit: 10, used: 1, remaining: 9 });
  });
  it("não conta meses anteriores nem reservas abandonadas", async () => {
    await h.db.insert(aiUsage).values([
      { userId, feature: "interview", status: "succeeded", createdAt: new Date(Date.now() - 40 * 864e5) },
      { userId, feature: "interview", status: "reserved", createdAt: new Date(Date.now() - 20 * 60_000) },
    ]);
    expect((await quotaStatus(userId, "premium", "interview")).used).toBe(0);
  });
});
