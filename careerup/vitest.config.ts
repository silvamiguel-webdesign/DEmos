import path from "node:path";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "src"),
      "server-only": path.resolve(import.meta.dirname, "tests/empty.ts"),
    },
  },
  test: {
    include: ["tests/**/*.test.{ts,tsx}"],
    testTimeout: 20_000,
    env: { DATABASE_URL: "postgres://nao-usado", STRIPE_PRICE_PREMIUM: "price_premium", STRIPE_PRICE_PRO: "price_pro" },
  },
});
