import { prisma } from "@/lib/db";
import { createOpenAiProvider } from "./providers/openai";
import { createOllamaProvider } from "./providers/ollama";
import { createDisabledProvider } from "./providers/disabled";
import type { AiProviderClient } from "./types";

export async function createAiClientForUser(userId: string): Promise<AiProviderClient> {
  const settings = await prisma.userSettings.findUnique({ where: { userId } });
  const provider = settings?.aiProvider ?? "DISABLED";
  if (provider === "OPENAI") {
    return createOpenAiProvider(settings?.openaiModel ?? "gpt-4o-mini", settings?.openaiApiKey);
  }
  if (provider === "OLLAMA") {
    return createOllamaProvider(
      settings?.ollamaBaseUrl ?? "http://localhost:11434",
      settings?.ollamaModel ?? "llama3.1",
    );
  }
  return createDisabledProvider();
}

export async function logAiUsage(args: {
  userId: string;
  provider: string;
  model: string;
  feature: string;
  promptTokens?: number;
  completionTokens?: number;
  durationMs: number;
  success: boolean;
  error?: string;
}) {
  try {
    await prisma.aiUsageLog.create({
      data: {
        userId: args.userId,
        provider: args.provider,
        model: args.model,
        feature: args.feature,
        promptTokens: args.promptTokens,
        completionTokens: args.completionTokens,
        durationMs: args.durationMs,
        success: args.success,
        error: args.error?.slice(0, 500),
      },
    });
  } catch {
    // never throw from logging
  }
}
