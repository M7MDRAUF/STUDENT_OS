// Unified AI provider interface.
// All AI calls are server-side only. No provider exposes secrets to the client.

export type AiProviderName = "openai" | "ollama" | "disabled";

export interface GenerateTextOptions {
  system: string;
  prompt: string;
  temperature?: number;
  maxTokens?: number;
  responseFormat?: "text" | "json";
}

export interface GenerateTextResult {
  text: string;
  raw?: unknown;
  usage?: {
    promptTokens?: number;
    completionTokens?: number;
    totalTokens?: number;
  };
}

export interface AiProviderClient {
  name: AiProviderName;
  model: string;
  generateText(options: GenerateTextOptions): Promise<GenerateTextResult>;
  testConnection(): Promise<{ ok: boolean; latencyMs: number; error?: string }>;
}

export class AiUnavailableError extends Error {
  constructor(
    message: string,
    public code:
      | "MISSING_KEY"
      | "OLLAMA_OFFLINE"
      | "OLLAMA_MODEL_MISSING"
      | "DISABLED"
      | "TIMEOUT"
      | "INVALID_JSON"
      | "UNKNOWN",
  ) {
    super(message);
    this.name = "AiUnavailableError";
  }
}
