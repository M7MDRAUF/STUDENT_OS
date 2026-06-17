import type { UserSettings } from "@prisma/client";

/**
 * Client-safe projection of {@link UserSettings}.
 *
 * SECURITY: this type intentionally omits `openaiApiKey`. The raw key must
 * never be serialized to a client component. Its presence is exposed only as
 * the boolean `hasCustomOpenAiKey` so the UI can show a "key saved" state
 * without revealing the secret.
 */
export type SettingsDto = {
  aiProvider: "OPENAI" | "OLLAMA" | "DISABLED";
  openaiModel: string;
  hasCustomOpenAiKey: boolean;
  ollamaBaseUrl: string;
  ollamaModel: string;
  dailyPlanningStart: string;
  dailyPlanningEnd: string;
  breakEveryMinutes: number;
  theme: "system" | "light" | "dark";
};

/**
 * Maps a persisted {@link UserSettings} row to the client-safe {@link SettingsDto}.
 * Strips `openaiApiKey` (and all other non-projected fields) and derives
 * `hasCustomOpenAiKey` from whether a non-empty key is stored.
 */
export function toSettingsDto(settings: UserSettings): SettingsDto {
  return {
    aiProvider: settings.aiProvider as SettingsDto["aiProvider"],
    openaiModel: settings.openaiModel,
    hasCustomOpenAiKey: Boolean(settings.openaiApiKey),
    ollamaBaseUrl: settings.ollamaBaseUrl,
    ollamaModel: settings.ollamaModel,
    dailyPlanningStart: settings.dailyPlanningStart,
    dailyPlanningEnd: settings.dailyPlanningEnd,
    breakEveryMinutes: settings.breakEveryMinutes,
    theme: settings.theme as SettingsDto["theme"],
  };
}
