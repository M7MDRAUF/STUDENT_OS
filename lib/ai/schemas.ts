import { z } from "zod";

// --- Daily Planner output ---

export const PlanScheduleBlockSchema = z.object({
  start: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/),
  end: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/),
  type: z.enum(["TASK", "BREAK", "REVIEW", "BUFFER"]),
  title: z.string().min(1).max(200),
  taskId: z.string().nullable().optional(),
  reason: z.string().max(300).default(""),
});

export const PlanOutputSchema = z.object({
  overview: z.string().max(800).default(""),
  focusTaskId: z.string().nullable().optional(),
  schedule: z.array(PlanScheduleBlockSchema).max(50).default([]),
  unscheduledTaskIds: z.array(z.string()).max(200).default([]),
  risks: z.array(z.string().max(300)).max(20).default([]),
  tips: z.array(z.string().max(300)).max(20).default([]),
});
export type PlanOutput = z.infer<typeof PlanOutputSchema>;

// --- Note Summary ---

export const NoteSummaryOutputSchema = z.object({
  summary: z.string().min(1).max(4000),
  keyConcepts: z.array(z.string().max(300)).max(30).default([]),
  importantDetails: z.array(z.string().max(500)).max(30).default([]),
  possibleExamTopics: z.array(z.string().max(300)).max(30).default([]),
});
export type NoteSummaryOutput = z.infer<typeof NoteSummaryOutputSchema>;

// --- Flashcards ---

export const FlashcardItemSchema = z.object({
  front: z.string().min(1).max(500),
  back: z.string().min(1).max(1000),
  difficulty: z.coerce.number().int().min(0).max(5).default(0),
});

export const FlashcardOutputSchema = z.object({
  flashcards: z.array(FlashcardItemSchema).min(1).max(50),
});
export type FlashcardOutput = z.infer<typeof FlashcardOutputSchema>;

// --- Quiz ---

export const QuizQuestionOutputSchema = z.object({
  type: z.enum(["multiple_choice", "true_false", "short_answer"]),
  prompt: z.string().min(1).max(500),
  options: z.array(z.string().max(200)).default([]),
  correctAnswer: z.string().min(1).max(300),
  explanation: z.string().max(500).default(""),
});

export const QuizOutputSchema = z.object({
  title: z.string().min(1).max(200),
  questions: z.array(QuizQuestionOutputSchema).min(1).max(30),
});
export type QuizOutput = z.infer<typeof QuizOutputSchema>;

// --- Weekly Report ---

export const WeeklyReportOutputSchema = z.object({
  summary: z.string().min(1).max(2000),
  wins: z.array(z.string().max(300)).max(20).default([]),
  weakSpots: z.array(z.string().max(300)).max(20).default([]),
  patterns: z.array(z.string().max(300)).max(20).default([]),
  recommendations: z.array(z.string().max(300)).max(20).default([]),
  nextWeekFocus: z.array(z.string().max(300)).max(20).default([]),
});
export type WeeklyReportOutput = z.infer<typeof WeeklyReportOutputSchema>;
