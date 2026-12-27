import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import * as schema from "@/db/schema";

/** PostgreSQL em memória com as migrações reais. */
export async function testDb() {
  const db = drizzle(new PGlite(), { schema });
  await migrate(db, { migrationsFolder: "./drizzle" });
  return db;
}
let n = 0;
export const newUser = () => ({ name: "Teste", email: `teste${++n}@exemplo.pt`, passwordHash: "x" });
