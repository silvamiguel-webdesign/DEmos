import { readdirSync, readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { includesPlan } from "@/config/plans";
import { parseResourceFile } from "@/modules/resources/file";
import { fill, isFillable, placeholders, slugify } from "@/modules/resources/schema";

it("preenche os espaços e mantém os que faltam", () => {
  const text = "Olá [nome], de [empresa]. Até já, [nome].";
  expect(placeholders(text)).toEqual(["nome", "empresa"]);
  expect(fill(text, { nome: "Rui $1", empresa: " " })).toBe("Olá Rui $1, de [empresa]. Até já, Rui $1.");
});
it("cria endereços sem acentos", () => expect(slugify("  Gestão & Emprego: já! ")).toBe("gestao-emprego-ja"));
it("o acesso segue a ordem dos planos", () => {
  expect(includesPlan("free", "premium")).toBe(false);
  expect(includesPlan("pro", "premium")).toBe(true);
});
it.each(readdirSync("content/recursos"))("%s é válido", (file) => {
  const r = parseResourceFile(file, readFileSync(`content/recursos/${file}`, "utf8"));
  if (isFillable(r.category)) expect(placeholders(r.body).length).toBeGreaterThan(2);
});
