import { drizzle } from "drizzle-orm/node-postgres";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import { Pool } from "pg";

export default async function setup() {
  const url = process.env.E2E_DATABASE_URL!;
  if (!new URL(url).pathname.includes("e2e")) throw new Error("A base de dados de testes tem de ter 'e2e' no nome: vai ser esvaziada.");
  const pool = new Pool({ connectionString: url });
  await migrate(drizzle(pool), { migrationsFolder: "./drizzle" });
  await pool.query("truncate users, stripe_events, rate_limits, admin_actions, resources cascade");
  await pool.query(`insert into resources (slug, title, category, summary, body, access, published) values
    ('gratis', 'Email gratuito', 'email', 'Resumo do email', 'Bom dia, [nome do contacto]. Obrigado, [o teu nome].', 'free', true),
    ('pago', 'Guia pago', 'guia', 'Resumo do guia', '## Segredo do guia', 'premium', true)`);
  await pool.end();
}
