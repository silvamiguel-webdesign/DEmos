import { createHash } from "node:crypto";
import { expect, test } from "@playwright/test";
import { PASSWORD, pool, register } from "./helpers";

test("registo, saída e entrada", async ({ page }) => {
  const email = await register(page);
  await page.getByRole("button", { name: "Terminar sessão" }).click();
  await expect(page).toHaveURL("/");
  await page.goto("/painel");
  await expect(page).toHaveURL(/entrar/);
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Palavra-passe").fill("palavra errada");
  await page.getByRole("button", { name: "Entrar" }).click();
  await expect(page.getByText("Email ou palavra-passe incorretos.")).toBeVisible();
  await expect(page.getByLabel("Email")).toHaveValue(email);
  await page.getByLabel("Palavra-passe").fill(PASSWORD);
  await page.getByRole("button", { name: "Entrar" }).click();
  await expect(page).toHaveURL(/painel/);
});

test("CV gratuito: guarda, pré-visualiza, exporta e respeita o limite", async ({ page }) => {
  await register(page);
  await page.goto("/cv");
  await page.getByRole("button", { name: "Criar o primeiro CV" }).click();
  await expect(page.getByTestId("pdf-preview").locator("canvas")).toHaveCount(1);
  await page.getByLabel("Título profissional").fill("Técnica de Logística");
  await page.getByText("Competências", { exact: true }).first().click();
  await page.getByRole("textbox", { name: "Competências" }).fill("Excel\nGestão de stock");
  await expect(page.getByRole("status").filter({ hasText: "Guardado" })).toBeVisible();
  await expect(page.getByRole("radio", { name: /Executivo/ })).toBeDisabled();
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "Exportar PDF" }).click();
  expect((await download).suggestedFilename()).toMatch(/\.pdf$/);
  await page.reload();
  await expect(page.getByLabel("Título profissional")).toHaveValue("Técnica de Logística");
  await page.goto("/cv");
  await expect(page.getByText("O plano Gratuito inclui 1 CV.")).toBeVisible();
  await expect(page.getByRole("button", { name: "Duplicar" })).toHaveCount(0);
});

test("ninguém acede ao CV de outra pessoa", async ({ page, browser }) => {
  await register(page);
  await page.goto("/cv");
  await page.getByRole("button", { name: "Criar o primeiro CV" }).click();
  await page.waitForURL(/\/cv\/[0-9a-f-]{36}/);
  const id = page.url().split("/").pop();
  const other = await (await browser.newContext()).newPage();
  expect((await other.request.get(`/api/cv/${id}/pdf`)).status()).toBe(401);
  await register(other);
  expect((await other.request.get(`/api/cv/${id}/pdf`)).status()).toBe(404);
  await other.goto(`/cv/${id}`);
  await expect(other.getByRole("heading", { name: "Não encontrámos esta página" })).toBeVisible();
});

test("simulação de entrevista do início à avaliação", async ({ page }) => {
  await register(page, "premium");
  await page.goto("/entrevistas/nova");
  await page.getByLabel("Profissão ou função").fill("Técnico de apoio ao cliente");
  await page.getByRole("button", { name: "Começar simulação" }).click();
  await page.getByLabel("Pergunta de teste 1?").fill("Primeira resposta.");
  await page.getByRole("button", { name: "Seguinte" }).click();
  await page.getByLabel("Pergunta de teste 2?").fill("Segunda resposta.");
  await expect(page.getByRole("status").filter({ hasText: "Guardado" })).toBeVisible();
  await page.reload();
  await expect(page.getByLabel("Pergunta de teste 3?")).toBeVisible();
  await page.getByRole("button", { name: "Seguinte" }).click();
  await page.getByRole("button", { name: "Seguinte" }).click();
  await expect(page.getByText("Falta responder a 3 perguntas")).toBeVisible();
  await page.getByRole("button", { name: "Terminar e receber avaliação" }).click();
  await expect(page.getByRole("heading", { name: "Resultado" })).toBeVisible();
  await expect(page.getByText("32", { exact: true })).toBeVisible();
  await page.goto("/entrevistas");
  await expect(page.getByText("Restam 9 de 10 simulações este mês.")).toBeVisible();
});

test("análise de CV é exclusiva do Pro", async ({ page }) => {
  const email = await register(page, "premium");
  await page.goto("/cv");
  await page.getByRole("button", { name: "Criar o primeiro CV" }).click();
  await page.waitForURL(/\/cv\/[0-9a-f-]{36}/);
  await page.goto(`${page.url()}/analise`);
  await expect(page.getByText("A análise avançada faz parte do Pro")).toBeVisible();
  const { EXAMPLE_CV } = await import("../src/modules/cv/example");
  await pool.query("update users set granted_plan = 'pro' where email = $1", [email]);
  await pool.query("update cvs set data = $1 where user_id = (select id from users where email = $2)", [EXAMPLE_CV, email]);
  await page.reload();
  await page.getByLabel("Função pretendida").fill("Gestora de Operações");
  await page.getByRole("button", { name: "Analisar CV" }).click();
  await expect(page.getByText("Coordenei [n] pessoas")).toBeVisible();
});

test("sem Stripe configurado não há botões de pagamento", async ({ page }) => {
  await register(page);
  await page.goto("/subscricao");
  await expect(page.getByText("Os pagamentos ainda não estão ativos.")).toBeVisible();
  await expect(page.getByRole("button", { name: /Subscrever/ })).toHaveCount(0);
});

test("administração: acesso restrito, oferta de plano e suspensão", async ({ page, browser }) => {
  const adminEmail = await register(page);
  expect((await page.goto("/admin"))?.status()).toBe(404);
  await pool.query("update users set role = 'admin' where email = $1", [adminEmail]);
  const other = await (await browser.newContext()).newPage();
  const target = await register(other);

  await page.goto(`/admin/utilizadores?q=${encodeURIComponent(target)}`);
  await page.getByRole("link", { name: "Pessoa Teste" }).click();
  await page.getByLabel("Plano").selectOption("pro");
  await page.getByRole("button", { name: "Oferecer acesso" }).click();
  await expect(page.getByText("Acesso atribuído.")).toBeVisible();
  await other.reload();
  await expect(other.getByText("Plano Pro")).toBeVisible();
  await page.getByRole("button", { name: "Suspender conta" }).click();
  await page.getByRole("button", { name: "Suspender", exact: true }).click();
  await expect(page.getByRole("button", { name: "Reativar conta" })).toBeVisible();
  await other.goto("/painel");
  await expect(other).toHaveURL(/entrar/);
});

test("exportar dados e eliminar a conta", async ({ page }) => {
  const email = await register(page);
  const data = await (await page.request.get("/api/conta/exportar")).json();
  expect(data.perfil.email).toBe(email);
  expect(JSON.stringify(data)).not.toContain("scrypt");
  await page.goto("/definicoes");
  await page.getByLabel("Confirma com a tua palavra-passe").fill(PASSWORD);
  await page.getByRole("button", { name: "Eliminar conta definitivamente" }).click();
  await expect(page.getByText("A tua conta e os teus dados foram eliminados.")).toBeVisible();
  expect((await pool.query("select 1 from users where email = $1", [email])).rowCount).toBe(0);
});

test("nova palavra-passe: a ligação só funciona uma vez e termina as sessões", async ({ page, browser }) => {
  const email = await register(page);
  const token = `token-${email}`;
  await pool.query(
    "insert into auth_tokens (id, user_id, type, expires_at) select $1, id, 'reset_password', now() + interval '1 hour' from users where email = $2",
    [createHash("sha256").update(token).digest("hex"), email],
  );
  const other = await (await browser.newContext()).newPage();
  const submit = async () => {
    await other.goto(`/nova-palavra-passe?token=${encodeURIComponent(token)}`);
    await other.getByLabel("Nova palavra-passe").fill("outra-frase-de-teste");
    await other.getByRole("button", { name: "Guardar palavra-passe" }).click();
  };
  await submit();
  await expect(other.getByText("Palavra-passe alterada. Já podes entrar.")).toBeVisible();
  await page.goto("/painel");
  await expect(page).toHaveURL(/entrar/);
  await submit();
  await expect(other.getByText("Esta ligação já foi usada ou expirou.")).toBeVisible();
  await other.goto("/entrar");
  await other.getByLabel("Email").fill(email);
  await other.getByLabel("Palavra-passe").fill("outra-frase-de-teste");
  await other.getByRole("button", { name: "Entrar" }).click();
  await expect(other).toHaveURL(/painel/);
});

test("recursos: preencher um modelo e respeitar o plano", async ({ page }) => {
  const email = await register(page);
  await page.goto("/recursos");
  await page.getByRole("link", { name: /Email gratuito/ }).click();
  await page.getByLabel("Nome do contacto").fill("Rita");
  await expect(page.getByTestId("modelo")).toHaveText("Bom dia, Rita. Obrigado, [o teu nome].");
  await expect(page.getByText("Falta 1 espaço por preencher.")).toBeVisible();
  await page.goto("/recursos/pago");
  await expect(page.getByText("Este recurso faz parte do Premium")).toBeVisible();
  expect(await page.content()).not.toContain("Segredo do guia");
  await pool.query("update users set granted_plan = 'premium', granted_until = now() + interval '1 day' where email = $1", [email]);
  await page.reload();
  await expect(page.getByRole("heading", { name: "Segredo do guia" })).toBeVisible();
});

test("administração cria, publica, edita e elimina um recurso", async ({ page }) => {
  const email = await register(page);
  expect((await page.goto("/admin/recursos"))?.status()).toBe(404);
  await pool.query("update users set role = 'admin' where email = $1", [email]);
  await page.goto("/admin/recursos/novo");
  await page.getByLabel("Título").fill("Guia de Négociação");
  await page.getByLabel("Quem pode ler").selectOption("free");
  await page.getByLabel("Resumo").fill("Um resumo de teste.");
  await page.getByRole("button", { name: "Criar rascunho" }).click();
  await expect(page.getByText("O conteúdo é demasiado curto.")).toBeVisible();
  await expect(page.getByLabel("Quem pode ler")).toHaveValue("free");
  await page.getByLabel("Conteúdo").fill("## Primeiro passo\n\nTexto do guia. <script>window.mau = 1</script>");
  await page.getByRole("button", { name: "Criar rascunho" }).click();
  await expect(page.getByRole("button", { name: "Publicar" })).toBeVisible();
  const url = page.url();
  expect((await page.goto("/recursos/guia-de-negociacao"))?.status()).toBe(404);
  await page.goto(url);
  await page.getByRole("button", { name: "Publicar" }).click();
  await expect(page.getByRole("button", { name: "Retirar da biblioteca" })).toBeVisible();
  await page.getByLabel("Título").fill("Guia de negociação");
  await page.getByRole("button", { name: "Guardar alterações" }).click();
  await expect(page.getByText("Recurso guardado.")).toBeVisible();
  await page.goto("/recursos/guia-de-negociacao");
  await expect(page.getByRole("heading", { name: "Primeiro passo" })).toBeVisible();
  expect(await page.evaluate(() => "mau" in window)).toBe(false);
  await page.goto(url);
  await page.getByRole("button", { name: "Eliminar" }).click();
  await page.getByRole("button", { name: "Eliminar recurso" }).click();
  await expect(page).toHaveURL(/\/admin\/recursos$/);
  await expect(page.getByText("Guia de negociação")).toHaveCount(0);
});
