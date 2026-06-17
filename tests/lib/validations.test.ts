import { describe, it, expect } from "vitest";
import {
  TaskStatus,
  TaskPriority,
  EnergyLevel,
  TransactionType,
  AiProvider,
  TaskCreateSchema,
  TransactionCreateSchema,
  SettingsUpdateSchema,
  IdSchema,
} from "@/lib/validations";

// These tests pin the frontend<->backend contract: enum option lists rendered
// in the UI must match exactly what the server accepts, and shared mutation
// schemas must keep their defaults / coercion / guards stable.

describe("enum contracts (UI option lists must match server)", () => {
  it("exposes the exact Task enums", () => {
    expect(TaskStatus.options).toEqual(["TODO", "IN_PROGRESS", "DONE", "ARCHIVED"]);
    expect(TaskPriority.options).toEqual(["LOW", "MEDIUM", "HIGH", "URGENT"]);
    expect(EnergyLevel.options).toEqual(["LOW", "MEDIUM", "HIGH"]);
  });

  it("exposes the exact Finance + AI enums", () => {
    expect(TransactionType.options).toEqual(["INCOME", "EXPENSE"]);
    expect(AiProvider.options).toEqual(["OPENAI", "OLLAMA", "DISABLED"]);
  });
});

describe("TaskCreateSchema", () => {
  it("applies defaults the UI relies on", () => {
    const parsed = TaskCreateSchema.parse({ title: "Read chapter 4" });
    expect(parsed.status).toBe("TODO");
    expect(parsed.priority).toBe("MEDIUM");
    expect(parsed.energyLevel).toBe("MEDIUM");
    expect(parsed.tags).toEqual([]);
  });

  it("rejects an empty title", () => {
    expect(TaskCreateSchema.safeParse({ title: "" }).success).toBe(false);
  });

  it("coerces numeric strings for estimatedMinutes", () => {
    const parsed = TaskCreateSchema.parse({ title: "x", estimatedMinutes: "45" });
    expect(parsed.estimatedMinutes).toBe(45);
  });
});

describe("TransactionCreateSchema", () => {
  it("coerces amount and accepts a valid type", () => {
    const parsed = TransactionCreateSchema.parse({
      type: "EXPENSE",
      amount: "12.50",
      category: "Coffee",
      date: "2026-01-01",
    });
    expect(parsed.amount).toBeCloseTo(12.5);
    expect(parsed.type).toBe("EXPENSE");
  });

  it("rejects non-positive amounts and bad types", () => {
    expect(
      TransactionCreateSchema.safeParse({
        type: "EXPENSE",
        amount: 0,
        category: "x",
        date: "2026-01-01",
      }).success,
    ).toBe(false);
    expect(
      TransactionCreateSchema.safeParse({
        type: "WITHDRAWAL",
        amount: 5,
        category: "x",
        date: "2026-01-01",
      }).success,
    ).toBe(false);
  });
});

describe("SettingsUpdateSchema", () => {
  it("enforces start < end via refine", () => {
    expect(
      SettingsUpdateSchema.safeParse({ dailyPlanningStart: "18:00", dailyPlanningEnd: "09:00" })
        .success,
    ).toBe(false);
    expect(
      SettingsUpdateSchema.safeParse({ dailyPlanningStart: "09:00", dailyPlanningEnd: "18:00" })
        .success,
    ).toBe(true);
  });

  it("strips unknown keys (so merged-row fields like id/userId never reach Prisma)", () => {
    const parsed = SettingsUpdateSchema.parse({
      theme: "dark",
      id: "should-be-stripped",
      userId: "should-be-stripped",
      createdAt: new Date(),
    });
    expect(parsed).toEqual({ theme: "dark" });
  });

  it("allows clearing the OpenAI key with null", () => {
    expect(SettingsUpdateSchema.safeParse({ openaiApiKey: null }).success).toBe(true);
  });

  it("rejects an invalid aiProvider", () => {
    expect(SettingsUpdateSchema.safeParse({ aiProvider: "GEMINI" }).success).toBe(false);
  });
});

describe("IdSchema (IDOR guard runs before the ownership query)", () => {
  it("accepts a valid cuid and rejects malformed ids", () => {
    expect(IdSchema.safeParse("ckqr9z8z80000qzrmn831i7rn").success).toBe(true);
    expect(IdSchema.safeParse("not-a-cuid").success).toBe(false);
    expect(IdSchema.safeParse("").success).toBe(false);
    expect(IdSchema.safeParse("1; DROP TABLE Task;").success).toBe(false);
  });
});
