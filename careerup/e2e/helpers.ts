import { expect, type Page } from "@playwright/test";
import { Pool } from "pg";

export const PASSWORD = "uma-frase-de-teste";
export const pool = new Pool({ connectionString: process.env.E2E_DATABASE_URL });
let n = 0;

export async function register(page: Page, plan?: "premium" | "pro") {
  const email = `pessoa-${process.pid}-${Date.now()}-${++n}@exemplo.pt`;
  await pool.query("delete from rate_limits where key like 'register:%'");
  await page.goto("/registar");
  await page.getByLabel("Nome").fill("Pessoa Teste");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Palavra-passe").fill(PASSWORD);
  await page.getByRole("checkbox").check();
  await page.getByRole("button", { name: "Criar conta" }).click();
  await expect(page.getByRole("heading", { name: "Olá, Pessoa" })).toBeVisible();
  if (plan) await pool.query("update users set granted_plan = $1, granted_until = now() + interval '5 days' where email = $2", [plan, email]);
  return email;
}
