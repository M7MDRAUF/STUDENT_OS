import { AiUnavailableError, type AiProviderClient, type GenerateTextOptions } from "../types";

export function createOllamaProvider(baseUrl: string, model: string): AiProviderClient {
  const url = baseUrl.replace(/\/+$/, "");

  async function callOllama(body: object, signal?: AbortSignal): Promise<Response> {
    try {
      return await fetch(`${url}/api/generate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
        signal,
      });
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      throw new AiUnavailableError(
        `Ollama is not reachable at ${url}. ${msg}`,
        "OLLAMA_OFFLINE",
      );
    }
  }

  return {
    name: "ollama",
    model,
    async generateText(opts: GenerateTextOptions) {
      const fullPrompt = `${opts.system}\n\n${opts.prompt}`;
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 120_000);
      try {
        const res = await callOllama(
          {
            model,
            prompt: fullPrompt,
            stream: false,
            options: {
              temperature: opts.temperature ?? 0.4,
              num_predict: opts.maxTokens ?? 1500,
            },
            ...(opts.responseFormat === "json" ? { format: "json" } : {}),
          },
          controller.signal,
        );
        if (!res.ok) {
          const errText = await res.text().catch(() => "");
          if (res.status === 404 || /model.*not.*found|pull model/i.test(errText)) {
            throw new AiUnavailableError(
              `Ollama model "${model}" is not pulled. Run: ollama pull ${model}`,
              "OLLAMA_MODEL_MISSING",
            );
          }
          throw new AiUnavailableError(
            `Ollama returned ${res.status}: ${errText.slice(0, 200)}`,
            "UNKNOWN",
          );
        }
        const data = (await res.json()) as {
          response?: string;
          prompt_eval_count?: number;
          eval_count?: number;
        };
        return {
          text: data.response ?? "",
          raw: data,
          usage: {
            promptTokens: data.prompt_eval_count,
            completionTokens: data.eval_count,
            totalTokens:
              (data.prompt_eval_count ?? 0) + (data.eval_count ?? 0) || undefined,
          },
        };
      } finally {
        clearTimeout(timeout);
      }
    },
    async testConnection() {
      const start = Date.now();
      try {
        // First, check the server is up via /api/tags
        const res = await fetch(`${url}/api/tags`).catch(() => null);
        if (!res || !res.ok) {
          return {
            ok: false,
            latencyMs: Date.now() - start,
            error: `Ollama not reachable at ${url}`,
          };
        }
        const data = (await res.json()) as { models?: Array<{ name: string }> };
        const found = data.models?.some((m) => m.name.startsWith(model));
        if (!found) {
          return {
            ok: false,
            latencyMs: Date.now() - start,
            error: `Model "${model}" not pulled. Run: ollama pull ${model}`,
          };
        }
        return { ok: true, latencyMs: Date.now() - start };
      } catch (e) {
        const msg = e instanceof Error ? e.message : String(e);
        return { ok: false, latencyMs: Date.now() - start, error: msg };
      }
    },
  };
}
