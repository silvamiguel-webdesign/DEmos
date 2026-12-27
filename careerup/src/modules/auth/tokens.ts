import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { and, eq, gt } from "drizzle-orm";
import { db } from "@/db";
import { authTokens } from "@/db/schema";

export const newToken = () => randomBytes(32).toString("base64url");
/** Só o resumo é guardado: quem ler a base de dados não consegue usar os tokens. */
export const hashToken = (token: string) => createHash("sha256").update(token).digest("hex");

type TokenType = (typeof authTokens.$inferSelect)["type"];
const LIFETIME_MS: Record<TokenType, number> = {
  verify_email: 48 * 3600_000,
  reset_password: 3600_000,
};

export async function issueToken(userId: string, type: TokenType) {
  const token = newToken();
  await db.delete(authTokens).where(and(eq(authTokens.userId, userId), eq(authTokens.type, type)));
  await db.insert(authTokens).values({
    id: hashToken(token),
    userId,
    type,
    expiresAt: new Date(Date.now() + LIFETIME_MS[type]),
  });
  return token;
}

/** Consome o token: só pode ser usado uma vez. */
export async function consumeToken(token: string, type: TokenType) {
  const [row] = await db
    .delete(authTokens)
    .where(and(eq(authTokens.id, hashToken(token)), eq(authTokens.type, type), gt(authTokens.expiresAt, new Date())))
    .returning({ userId: authTokens.userId });
  return row?.userId ?? null;
}
