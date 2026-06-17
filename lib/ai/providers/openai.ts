import OpenAI from "openai";
import { AiUnavailableError, type AiProviderClient, type GenerateTextOptions } from "../types";

let cachedClient: OpenAI | null = null;
let cachedKey: string | null = null;

function getOpenAiClient(apiKey: string): OpenAI {
  if (!cachedClient || cachedKey !== apiKey) {
    cachedClient = new OpenAI({ apiKey, timeout: 120_000, maxRetries: 1 });
    cachedKey = apiKey;
  }
  return cachedClient;
}

export function createOpenAiProvider(model: string, customApiKey?: string | null): AiProviderClient {
  const apiKey = customApiKey || process.env.OPENAI_API_KEY;

  return {
    name: "openai",
    model,
    async generateText(opts: GenerateTextOptions) {
      if (!apiKey) {
        throw new AiUnavailableError("OpenAI API key is missing on the server.", "MISSING_KEY");
      }
      const client = getOpenAiClient(apiKey);
      try {
        const completion = await client.chat.completions.create({
          model,
          temperature: opts.temperature ?? 0.4,
          max_tokens: opts.maxTokens ?? 1500,
          ...(opts.responseFormat === "json" ? { response_format: { type: "json_object" } } : {}),
          messages: [
            { role: "system", content: opts.system },
            { role: "user", content: opts.prompt },
          ],
        });
        const text = completion.choices[0]?.message?.content ?? "";
        return {
          text,
          raw: completion,
          usage: {
            promptTokens: completion.usage?.prompt_tokens,
            completionTokens: completion.usage?.completion_tokens,
            totalTokens: completion.usage?.total_tokens,
          },
        };
      } catch (e: unknown) {
        const msg = e instanceof Error ? e.message : String(e);
        if (msg.toLowerCase().includes("api key")) {
          throw new AiUnavailableError("OpenAI rejected the API key.", "MISSING_KEY");
        }
        throw new AiUnavailableError(`OpenAI request failed: ${msg}`, "UNKNOWN");
      }
    },
    async testConnection() {
      const start = Date.now();
      try {
        await this.generateText({
          system: "You are a connectivity check.",
          prompt: "Reply with the single word: ok",
          temperature: 0,
          maxTokens: 5,
        });
        return { ok: true, latencyMs: Date.now() - start };
      } catch (e) {
        const msg = e instanceof Error ? e.message : String(e);
        return { ok: false, latencyMs: Date.now() - start, error: msg };
      }
    },
  };
}
