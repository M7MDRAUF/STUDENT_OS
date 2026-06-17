"use server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { requireUserId } from "@/lib/auth";
import { clamp } from "@/lib/utils";
import { IdSchema } from "@/lib/validations";

const FlashcardCreateSchema = z.object({
  noteId: z.string().optional().nullable(),
  front: z.string().min(1).max(500),
  back: z.string().min(1).max(2000),
});

const ReviewSchema = z.object({
  quality: z.coerce.number().int().min(0).max(5),
});

export async function listDecksAction() {
  const userId = await requireUserId();
  const cards = await prisma.flashcard.findMany({
    where: { userId },
    include: { note: { select: { id: true, title: true } } },
  });
  const decks = new Map<
    string,
    { id: string | null; title: string; count: number; dueCount: number }
  >();
  const now = new Date();
  for (const c of cards) {
    const key = c.noteId ?? "__standalone__";
    const title = c.note?.title ?? "Standalone";
    const d = decks.get(key) ?? { id: c.noteId, title, count: 0, dueCount: 0 };
    d.count++;
    if (!c.nextReviewAt || c.nextReviewAt <= now) d.dueCount++;
    decks.set(key, d);
  }
  return Array.from(decks.values()).sort((a, b) => b.dueCount - a.dueCount);
}

export async function listFlashcardsAction(noteId: string | null) {
  if (noteId) IdSchema.parse(noteId);
  const userId = await requireUserId();
  const now = new Date();
  const cards = await prisma.flashcard.findMany({
    where: { userId, noteId: noteId || null },
    orderBy: { createdAt: "desc" },
  });
  return cards.sort((a, b) => {
    const aDue = !a.nextReviewAt || a.nextReviewAt <= now;
    const bDue = !b.nextReviewAt || b.nextReviewAt <= now;
    if (aDue !== bDue) return aDue ? -1 : 1;
    const at = a.nextReviewAt?.getTime() ?? 0;
    const bt = b.nextReviewAt?.getTime() ?? 0;
    return at - bt;
  });
}

/**
 * Manual flashcard creation. Currently flashcards are produced by the AI
 * generator (notes/ai-actions.ts); this action backs a planned "add card by
 * hand" UI and is intentionally retained as a ready, ownership-safe endpoint.
 */
export async function createFlashcardAction(input: unknown) {
  const userId = await requireUserId();
  const data = FlashcardCreateSchema.parse(input);
  if (data.noteId) {
    IdSchema.parse(data.noteId);
    const note = await prisma.studyNote.findFirst({
      where: { id: data.noteId, userId },
      select: { id: true },
    });
    if (!note) throw new Error("NOT_FOUND");
  }
  const card = await prisma.flashcard.create({
    data: {
      userId,
      noteId: data.noteId || null,
      front: data.front,
      back: data.back,
      difficulty: 250, // easeFactor * 100, default 2.5
      reviewCount: 0,
      nextReviewAt: new Date(),
    },
  });
  revalidatePath("/flashcards");
  return card.id;
}

export async function deleteFlashcardAction(id: string) {
  IdSchema.parse(id);
  const userId = await requireUserId();
  const result = await prisma.flashcard.deleteMany({ where: { id, userId } });
  if (result.count === 0) throw new Error("NOT_FOUND");
  revalidatePath("/flashcards");
}

/**
 * Simplified SM-2:
 *  - difficulty column stores easeFactor * 100 (int)
 *  - reviewCount stores repetitions
 *  - interval derived from (nextReviewAt - lastReviewedAt); default 1 day
 */
export async function reviewFlashcardAction(id: string, input: unknown) {
  IdSchema.parse(id);
  const userId = await requireUserId();
  const { quality } = ReviewSchema.parse(input);
  const card = await prisma.flashcard.findFirst({ where: { id, userId } });
  if (!card) throw new Error("NOT_FOUND");

  const now = new Date();
  let ease = (card.difficulty || 250) / 100;
  let repetitions = card.reviewCount || 0;
  const prevInterval =
    card.nextReviewAt && card.lastReviewedAt
      ? Math.max(
          1,
          Math.round((card.nextReviewAt.getTime() - card.lastReviewedAt.getTime()) / 86400000),
        )
      : 1;

  let interval: number;
  if (quality < 3) {
    repetitions = 0;
    interval = 1;
  } else {
    repetitions += 1;
    if (repetitions === 1) interval = 1;
    else if (repetitions === 2) interval = 6;
    else interval = Math.round(prevInterval * ease);
  }

  // Update ease (SM-2 formula)
  ease = ease + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02));
  ease = clamp(ease, 1.3, 3.0);

  const nextReviewAt = new Date(now.getTime() + interval * 86400000);

  await prisma.flashcard.updateMany({
    where: { id: card.id, userId },
    data: {
      difficulty: Math.round(ease * 100),
      reviewCount: repetitions,
      lastReviewedAt: now,
      nextReviewAt,
    },
  });

  revalidatePath("/flashcards");
  return { interval, ease, nextReviewAt };
}
