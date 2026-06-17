import { describe, it, expect } from "vitest";
import type { UserSettings } from "@prisma/client";
import { toSettingsDto } from "@/lib/settings-dto";

function makeSettings(overrides: Partial<UserSettings> = {}): UserSettings {
  return {
    id: "settings_1",
    userId: "user_1",
    aiProvider: "OPENAI",
    openaiModel: "gpt-4o-mini",
    openaiApiKey: "sk-proj-SUPER-SECRET-KEY",
    ollamaBaseUrl: "http://localhost:11434",
    ollamaModel: "llama3.1",
    dailyPlanningStart: "09:00",
    dailyPlanningEnd: "18:00",
    breakEveryMinutes: 90,
    theme: "system",
    createdAt: new Date("2025-01-01T00:00:00Z"),
    updatedAt: new Date("2025-01-02T00:00:00Z"),
    ...overrides,
  };
}

describe("toSettingsDto", () => {
  it("never includes the raw openaiApiKey", () => {
    const dto = toSettingsDto(makeSettings());
    expect(dto).not.toHaveProperty("openaiApiKey");
    expect(Object.keys(dto)).not.toContain("openaiApiKey");
    // Defense in depth: the secret must not appear anywhere in the serialized payload.
    expect(JSON.stringify(dto)).not.toContain("SUPER-SECRET-KEY");
  });

  it("reports hasCustomOpenAiKey=true when a key is stored", () => {
    const dto = toSettingsDto(makeSettings({ openaiApiKey: "sk-anything" }));
    expect(dto.hasCustomOpenAiKey).toBe(true);
  });

  it("reports hasCustomOpenAiKey=false when no key is stored", () => {
    expect(toSettingsDto(makeSettings({ openaiApiKey: null })).hasCustomOpenAiKey).toBe(false);
    expect(toSettingsDto(makeSettings({ openaiApiKey: "" })).hasCustomOpenAiKey).toBe(false);
  });

  it("does not leak server-only fields (id, userId, timestamps)", () => {
    const dto = toSettingsDto(makeSettings());
    expect(dto).not.toHaveProperty("id");
    expect(dto).not.toHaveProperty("userId");
    expect(dto).not.toHaveProperty("createdAt");
    expect(dto).not.toHaveProperty("updatedAt");
  });

  it("projects the non-sensitive settings faithfully", () => {
    const dto = toSettingsDto(makeSettings());
    expect(dto).toEqual({
      aiProvider: "OPENAI",
      openaiModel: "gpt-4o-mini",
      hasCustomOpenAiKey: true,
      ollamaBaseUrl: "http://localhost:11434",
      ollamaModel: "llama3.1",
      dailyPlanningStart: "09:00",
      dailyPlanningEnd: "18:00",
      breakEveryMinutes: 90,
      theme: "system",
    });
  });
});
