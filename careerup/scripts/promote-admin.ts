import "dotenv/config";
import { Pool } from "pg";

const email = process.argv[2]?.trim().toLowerCase();
if (!email) {
  console.error("Utilização: npm run admin:promote -- email@exemplo.pt");
  process.exit(1);
}
const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const { rowCount } = await pool.query("update users set role = 'admin' where email = $1", [email]);
await pool.end();
if (!rowCount) {
  console.error(`Não existe nenhuma conta com o email ${email}. Regista-a primeiro na plataforma.`);
  process.exit(1);
}
console.log(`${email} é agora administrador(a).`);
