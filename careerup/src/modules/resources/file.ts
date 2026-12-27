import { resourceSchema } from "./schema";

/** Lê um ficheiro com cabeçalho "chave: valor" entre linhas "---". O nome do ficheiro é o endereço. */
export function parseResourceFile(filename: string, content: string) {
  const match = /^---\n([\s\S]*?)\n---\n([\s\S]*)$/.exec(content);
  if (!match) throw new Error(`${filename}: falta o cabeçalho.`);
  const meta = Object.fromEntries(match[1]!.split("\n").map((l) => [l.slice(0, l.indexOf(":")).trim(), l.slice(l.indexOf(":") + 1).trim()]));
  const parsed = resourceSchema.safeParse({ ...meta, body: match[2] });
  if (!parsed.success) throw new Error(`${filename}: ${parsed.error.issues[0]!.message}`);
  return { ...parsed.data, slug: filename.replace(/\.md$/, "") };
}
