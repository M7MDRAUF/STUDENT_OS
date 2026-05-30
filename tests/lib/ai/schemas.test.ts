import { describe, it, expect } from "vitest";
import {
  PlanOutputSchema,
  NoteSummaryOutputSchema,
  FlashcardOutputSchema,
  QuizOutputSchema,
} from "@/lib/ai/schemas";

describe("PlanOutputSchema", () => {
  it("applies defaults for missing arrays and overview", () => {
    const parsed = PlanOutputSchema.parse({});
    expect(parsed.overview).toBe("");
    expect(parsed.schedule).toEqual([]);
    expect(parsed.unscheduledTaskIds).toEqual([]);
    expect(parsed.risks).toEqual([]);
    expect(parsed.tips).toEqual([]);
  });

  it("accepts a valid schedule block", () => {
    const parsed = PlanOutputSchema.parse({
      schedule: [
        { start: "09:00", end: "10:30", type: "TASK", title: "Study calc" },
      ],
    });
    expect(parsed.schedule[0].reason).toBe("");
    expect(parsed.schedule[0].type).toBe("TASK");
  });

  it("rejects invalid time format", () => {
    expect(() =>
      PlanOutputSchema.parse({
        schedule: [{ start: "9am", end: "10:00", type: "TASK", title: "x" }],
      }),
    ).toThrow();
  });
});

describe("NoteSummaryOutputSchema", () => {
  it("rejects empty summary", () => {
    expect(() => NoteSummaryOutputSchema.parse({ summary: "" })).toThrow();
  });

  it("accepts minimal valid summary", () => {
    const parsed = NoteSummaryOutputSchema.parse({ summary: "Short summary." });
    expect(parsed.keyConcepts).toEqual([]);
    expect(parsed.importantDetails).toEqual([]);
    expect(parsed.possibleExamTopics).toEqual([]);
  });
});

describe("FlashcardOutputSchema", () => {
  it("requires at least one card", () => {
    expect(() => FlashcardOutputSchema.parse({ flashcards: [] })).toThrow();
  });

  it("accepts a single card and defaults difficulty to 0", () => {
    const parsed = FlashcardOutputSchema.parse({
      flashcards: [{ front: "Q?", back: "A." }],
    });
    expect(parsed.flashcards[0].difficulty).toBe(0);
  });
});

describe("QuizOutputSchema", () => {
  it("validates allowed question types", () => {
    const parsed = QuizOutputSchema.parse({
      title: "Sample Quiz",
      questions: [
        {
          type: "multiple_choice",
          prompt: "2+2?",
          options: ["3", "4"],
          correctAnswer: "4",
        },
        {
          type: "true_false",
          prompt: "Sky is blue.",
          correctAnswer: "true",
        },
        {
          type: "short_answer",
          prompt: "Capital of France?",
          correctAnswer: "Paris",
        },
      ],
    });
    expect(parsed.questions).toHaveLength(3);
    expect(parsed.questions[0].explanation).toBe("");
  });

  it("rejects unknown question type", () => {
    expect(() =>
      QuizOutputSchema.parse({
        title: "X",
        questions: [
          { type: "essay", prompt: "Discuss.", correctAnswer: "n/a" },
        ],
      }),
    ).toThrow();
  });

  it("requires at least one question", () => {
    expect(() =>
      QuizOutputSchema.parse({ title: "Empty", questions: [] }),
    ).toThrow();
  });
});
