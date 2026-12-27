/** Imita a API de IA nos testes, para não gastar créditos nem depender da rede. */
import { createServer } from "node:http";

const bodyFor = (request) => {
  const props = Object.keys(request.output_config.format.schema.properties);
  if (props.includes("questions")) return { questions: [1, 2, 3, 4, 5].map((n) => ({ question: `Pergunta de teste ${n}?`, hint: "Pista de teste." })) };
  if (props.includes("answers")) {
    const numbers = [...request.messages[0].content.matchAll(/<resposta numero="(\d+)">/g)].map((m) => Number(m[1]));
    return {
      answers: numbers.map((position) => ({ position, score: 8, strengths: ["Exemplo concreto"], improvements: ["Quantifica"], suggestion: "Versão com [resultado]." })),
      report: { summary: "Boa base.", priorities: ["Treinar exemplos"] },
    };
  }
  return { score: 64, summary: "CV claro.", strengths: ["Percurso coerente"], issues: [{ section: "Perfil", problem: "Vago", suggestion: "Concretiza" }], missingKeywords: ["ERP"], rewrites: [{ original: "Fiz", improved: "Coordenei [n] pessoas" }] };
};

createServer((req, res) => {
  let raw = "";
  req.on("data", (c) => (raw += c));
  req.on("end", () => {
    if (req.method !== "POST") return res.end("ok");
    const request = JSON.parse(raw);
    res.setHeader("content-type", "application/json");
    res.end(JSON.stringify({
      id: "msg_teste", type: "message", role: "assistant", model: request.model, stop_reason: "end_turn", stop_sequence: null,
      content: [{ type: "text", text: JSON.stringify(bodyFor(request)) }], usage: { input_tokens: 100, output_tokens: 50 },
    }));
  });
}).listen(4010);
