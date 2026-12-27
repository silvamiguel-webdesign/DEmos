import "server-only";
import { drizzle, type NodePgDatabase } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import { env } from "@/config/env";
import * as schema from "./schema";

type Db = NodePgDatabase<typeof schema>;
const store = globalThis as unknown as { __careerupDb?: Db };

function connect(): Db {
  return (store.__careerupDb ??= drizzle(new Pool({ connectionString: env().DATABASE_URL, max: 10 }), { schema }));
}

/** Liga à base de dados apenas quando é usada pela primeira vez. */
export const db = new Proxy({} as Db, {
  get(_target, key) {
    const real = connect();
    const value = Reflect.get(real, key, real);
    return typeof value === "function" ? value.bind(real) : value;
  },
});

export type Tx = Parameters<Parameters<Db["transaction"]>[0]>[0];
