"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { requireUserId } from "@/lib/auth";
import { createAiClientForUser, logAiUsage } from "@/lib/ai/factory";
import { generateValidatedJson } from "@/lib/ai/json";
import { rateLimit } from "@/lib/rate-limit";
import {
  NoteSummaryOutputSchema,
  FlashcardOutputSchema,
  QuizOutputSchema,
  type NoteSummaryOutput,
  type FlashcardOutput,
  type QuizOutput,
} from "@/lib/ai/schemas";
import {
  NOTE_SUMMARY_SYSTEM,
  noteSummaryUserPrompt,
  FLASHCARD_SYSTEM,
  flashcardUserPrompt,
  QUIZ_SYSTEM,
  quizUserPrompt,
} from "@/lib/ai/prompts";
import { AiUnavailableError, type AiProviderClient } from "@/lib/ai/types";

export type ActionResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: { code: string; message: string } };

async function loadOwnedNote(noteId: string, userId: string) {
  const note = await prisma.studyNote.findFirst({ where: { id: noteId, userId } });
  if (!note) throw new Error("NOT_FOUND");
  return note;
}

export async function summarizeNoteAction(
  noteId: string,
): Promise<ActionResult<{ noteId: string; summary: NoteSummaryOutput }>> {
  const userId = await requireUserId();
  const limiter = rateLimit(`ai:${userId}`, { limit: 15, windowMs: 60000 });
  if (!limiter.success) {
    return {
      ok: false,
      error: { code: "RATE_LIMIT", message: "Too many requests. Please try again later." },
    };
  }
  const note = await loadOwnedNote(noteId, userId);
  const t0 = Date.now();
  let client: AiProviderClient | null = null;
  try {
    client = await createAiClientForUser(userId);
    const { data, usage } = await generateValidatedJson(client, NoteSummaryOutputSchema, {
      system: NOTE_SUMMARY_SYSTEM,
      prompt: noteSummaryUserPrompt({
        title: note.title,
        course: note.course ?? undefined,
        content: note.contentMarkdown,
      }),
      temperature: 0.2,
      maxTokens: 2000,
    });

    await prisma.studyNote.updateMany({
      where: { id: note.id, userId },
      data: { summary: JSON.stringify(data) },
    });

    await logAiUsage({
      userId,
      provider: client.name,
      model: client.model,
      feature: "note_summary",
      promptTokens: usage?.promptTokens,
      completionTokens: usage?.completionTokens,
      durationMs: Date.now() - t0,
      success: true,
    });

    revalidatePath(`/notes/${note.id}`);
    revalidatePath("/notes");
    return { ok: true, data: { noteId: note.id, summary: data } };
  } catch (err) {
    const code = err instanceof AiUnavailableError ? err.code : "UNKNOWN";
    const message = err instanceof Error ? err.message : String(err);
    await logAiUsage({
      userId,
      provider: client?.name ?? "unknown",
      model: client?.model ?? "unknown",
      feature: "note_summary",
      durationMs: Date.now() - t0,
      success: false,
      error: `${code}: ${message}`,
    });
    return { ok: false, error: { code, message } };
  }
}

export async function generateFlashcardsFromNoteAction(
  noteId: string,
  count = 10,
): Promise<ActionResult<{ created: number; flashcards: FlashcardOutput["flashcards"] }>> {
  const userId = await requireUserId();
  const limiter = rateLimit(`ai:${userId}`, { limit: 15, windowMs: 60000 });
  if (!limiter.success) {
    return {
      ok: false,
      error: { code: "RATE_LIMIT", message: "Too many requests. Please try again later." },
    };
  }
  const note = await loadOwnedNote(noteId, userId);
  const t0 = Date.now();
  let client: AiProviderClient | null = null;
  try {
    client = await createAiClientForUser(userId);
    const { data, usage } = await generateValidatedJson(client, FlashcardOutputSchema, {
      system: FLASHCARD_SYSTEM,
      prompt:
        flashcardUserPrompt({ title: note.title, content: note.contentMarkdown }) +
        `\n\nTarget count: approximately ${count} cards.`,
      temperature: 0.4,
      maxTokens: 3000,
    });

    const cards = data.flashcards.slice(0, Math.max(1, count));
    await prisma.flashcard.createMany({
      data: cards.map((c) => {
        const mappedDifficulty =
          c.difficulty === 1
            ? 280
            : c.difficulty === 2
              ? 260
              : c.difficulty === 3
                ? 250
                : c.difficulty === 4
                  ? 220
                  : c.difficulty === 5
                    ? 180
                    : 250;
        return {
          userId,
          noteId: note.id,
          front: c.front,
          back: c.back,
          difficulty: mappedDifficulty,
        };
      }),
    });

    await logAiUsage({
      userId,
      provider: client.name,
      model: client.model,
      feature: "flashcards",
      promptTokens: usage?.promptTokens,
      completionTokens: usage?.completionTokens,
      durationMs: Date.now() - t0,
      success: true,
    });

    revalidatePath(`/notes/${note.id}`);
    revalidatePath("/flashcards");
    return { ok: true, data: { created: cards.length, flashcards: cards } };
  } catch (err) {
    const code = err instanceof AiUnavailableError ? err.code : "UNKNOWN";
    const message = err instanceof Error ? err.message : String(err);
    await logAiUsage({
      userId,
      provider: client?.name ?? "unknown",
      model: client?.model ?? "unknown",
      feature: "flashcards",
      durationMs: Date.now() - t0,
      success: false,
      error: `${code}: ${message}`,
    });
    return { ok: false, error: { code, message } };
  }
}

export interface GenerateQuizOptions {
  numQuestions?: number;
  difficulty?: "EASY" | "MEDIUM" | "HARD";
}

export async function generateQuizFromNoteAction(
  noteId: string,
  options: GenerateQuizOptions = {},
): Promise<ActionResult<{ quizId: string; quiz: QuizOutput }>> {
  const userId = await requireUserId();
  const limiter = rateLimit(`ai:${userId}`, { limit: 15, windowMs: 60000 });
  if (!limiter.success) {
    return {
      ok: false,
      error: { code: "RATE_LIMIT", message: "Too many requests. Please try again later." },
    };
  }
  const note = await loadOwnedNote(noteId, userId);
  const numQuestions = options.numQuestions ?? 5;
  const difficulty = options.difficulty ?? "MEDIUM";
  const t0 = Date.now();
  let client: AiProviderClient | null = null;
  try {
    client = await createAiClientForUser(userId);
    const { data, usage } = await generateValidatedJson(client, QuizOutputSchema, {
      system: QUIZ_SYSTEM,
      prompt:
        quizUserPrompt({ title: note.title, content: note.contentMarkdown }) +
        `\n\nTarget number of questions: ${numQuestions}. Difficulty: ${difficulty}.`,
      temperature: 0.4,
      maxTokens: 3000,
    });

    const quiz = await prisma.quiz.create({
      data: {
        userId,
        noteId: note.id,
        title: data.title,
        questions: {
          create: data.questions.map((q, i) => ({
            type: q.type,
            prompt: q.prompt,
            options: JSON.stringify(q.options ?? []),
            correctAnswer: q.correctAnswer,
            explanation: q.explanation ?? "",
            orderIndex: i,
          })),
        },
      },
    });

    await logAiUsage({
      userId,
      provider: client.name,
      model: client.model,
      feature: "quiz",
      promptTokens: usage?.promptTokens,
      completionTokens: usage?.completionTokens,
      durationMs: Date.now() - t0,
      success: true,
    });

    revalidatePath(`/notes/${note.id}`);
    revalidatePath("/quizzes");
    return { ok: true, data: { quizId: quiz.id, quiz: data } };
  } catch (err) {
    const code = err instanceof AiUnavailableError ? err.code : "UNKNOWN";
    const message = err instanceof Error ? err.message : String(err);
    await logAiUsage({
      userId,
      provider: client?.name ?? "unknown",
      model: client?.model ?? "unknown",
      feature: "quiz",
      durationMs: Date.now() - t0,
      success: false,
      error: `${code}: ${message}`,
    });
    return { ok: false, error: { code, message } };
  }
}
