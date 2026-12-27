import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import type { z } from "zod";
import { env, features } from "@/config/env";

/** Erro com uma mensagem que pode ser mostrada ao utilizador. */
export class AiError extends Error {}

const DEFAULT_MODEL = "claude-opus-5-6";
let client: Anthropic | undefined;

type Request<T extends z.ZodType> = {
  system: string;
  prompt: string;
  schema: T;
  effort: "low" | "medium" | "high";
};

/**
 * Única ligação da aplicação ao fornecedor de IA. Para trocar de fornecedor,
 * basta reescrever esta função: o resto do código só conhece esquemas.
 */
export async function generateStructured<T extends z.ZodType>({ system, prompt, schema, effort }: Request<T>) {
  if (!features.ai()) throw new AiError("A inteligência artificial ainda não está ativa.");
  client ??= new Anthropic({ apiKey: env().ANTHROPIC_API_KEY, timeout: 100_000, maxRetries: 1 });

  try {
    const response = await client.beta.messages.parse({
      model: env().AI_MODEL ?? DEFAULT_MODEL,
      max_tokens: 16_000,
      system,
      messages: [{ role: "user", content: prompt }],
      output_config: { effort, format: betaZodOutputFormat(schema) },
      // Se o modelo principal recusar um pedido legítimo, a API tenta outro na mesma chamada.
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
    });
    if (response.stop_reason === "refusal") {
      throw new AiError("Não foi possível processar este conteúdo. Revê o texto e tenta de novo.");
    }
    if (response.stop_reason !== "end_turn" || response.parsed_output == null) {
      throw new AiError("A resposta da IA veio incompleta. Tenta de novo.");
    }
    return {
      data: response.parsed_output as z.infer<T>,
      inputTokens: response.usage.input_tokens,
      outputTokens: response.usage.output_tokens,
    };
  } catch (error) {
    if (error instanceof AiError) throw error;
    // Regista o tipo de falha, nunca o conteúdo enviado pelo utilizador.
    if (error instanceof Anthropic.AuthenticationError) {
      console.error("[ia] Chave da API inválida.");
    } else if (error instanceof Anthropic.RateLimitError) {
      console.error("[ia] Limite do fornecedor atingido.");
      throw new AiError("O serviço está com muita procura. Tenta de novo dentro de um minuto.");
    } else if (error instanceof Anthropic.APIError) {
      console.error(`[ia] Erro da API: ${error.status ?? "sem ligação"} ${error.type ?? ""}`);
    } else {
      console.error("[ia] Resposta inesperada:", error instanceof Error ? error.name : "desconhecido");
    }
    throw new AiError("O serviço de IA não respondeu. Tenta de novo dentro de momentos.");
  }
}
