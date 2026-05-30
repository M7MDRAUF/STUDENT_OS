import { AiUnavailableError, type AiProviderClient } from "../types";

export function createDisabledProvider(): AiProviderClient {
  return {
    name: "disabled",
    model: "none",
    async generateText() {
      throw new AiUnavailableError(
        "AI is disabled. Enable a provider in Settings to use AI features.",
        "DISABLED",
      );
    },
    async testConnection() {
      return { ok: false, latencyMs: 0, error: "AI is disabled in settings." };
    },
  };
}
