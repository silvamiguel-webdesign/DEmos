/** Carrega os recursos iniciais de content/recursos. Só acrescenta os que faltam: não altera os existentes. */
import "dotenv/config";
import { readdirSync, readFileSync } from "node:fs";
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import { resources } from "@/db/schema";
import { parseResourceFile } from "@/modules/resources/file";

const dir = "content/recursos";
const rows = readdirSync(dir).filter((f) => f.endsWith(".md")).map((f) => parseResourceFile(f, readFileSync(`${dir}/${f}`, "utf8")));
const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const added = await drizzle(pool)
  .insert(resources)
  .values(rows.map((r) => ({ ...r, published: true })))
  .onConflictDoNothing({ target: resources.slug })
  .returning({ slug: resources.slug });
await pool.end();
console.log(`${added.length} recursos acrescentados, ${rows.length - added.length} já existiam.`);
