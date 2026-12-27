import { defineConfig, devices } from "@playwright/test";

const DATABASE_URL = process.env.E2E_DATABASE_URL ?? "postgres://careerup:careerup@localhost:5432/careerup_e2e";
process.env.E2E_DATABASE_URL = DATABASE_URL;

/** Requer uma compilação (npm run build) e uma base de dados de testes, que é esvaziada. */
export default defineConfig({
  testDir: "e2e",
  globalSetup: "./e2e/setup.ts",
  workers: 2,
  fullyParallel: true,
  use: { baseURL: "http://localhost:3100", locale: "pt-PT", ...devices["Desktop Chrome"] },
  webServer: [
    { command: "node e2e/fake-ai.mjs", url: "http://localhost:4010" },
    {
      command: "npx next start -p 3100",
      url: "http://localhost:3100/entrar",
      env: { DATABASE_URL, APP_URL: "http://localhost:3100", ANTHROPIC_API_KEY: "chave-de-teste", ANTHROPIC_BASE_URL: "http://localhost:4010" },
    },
  ],
});
