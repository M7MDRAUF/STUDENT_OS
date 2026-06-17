"use server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { requireUserId } from "@/lib/auth";
import { safeJson } from "@/lib/utils";

import { IdSchema } from "@/lib/validations";

const QuestionSchema = z.object({
  type: z.enum(["multiple_choice", "true_false", "short_answer"]),
  prompt: z.string().min(1).max(1000),
  options: z.array(z.string().max(300)).default([]),
  correctAnswer: z.string().min(1).max(500),
  explanation: z.string().max(1000).optional().or(z.literal("")),
});

const QuizCreateSchema = z.object({
  title: z.string().min(1).max(200),
  noteId: z.string().optional().nullable(),
  questions: z.array(QuestionSchema).min(1).max(50),
});

const SubmitSchema = z.object({
  answers: z.record(z.string(), z.string()),
});

function normalizeAnswer(s: string): string {
  return s
    .toLowerCase()
    .trim()
    .replace(/[.,\/#!$%\^&\*;:{}=\-_`~()]/g, "")
    .replace(/\s+/g, " ");
}

export async function listQuizzesAction() {
  const userId = await requireUserId();
  return prisma.quiz.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    include: {
      note: { select: { id: true, title: true } },
      _count: { select: { questions: true, attempts: true } },
    },
  });
}

export async function getQuizAction(id: string) {
  IdSchema.parse(id);
  const userId = await requireUserId();
  const quiz = await prisma.quiz.findFirst({
    where: { id, userId },
    include: { questions: { orderBy: { orderIndex: "asc" } } },
  });
  if (!quiz) throw new Error("NOT_FOUND");
  return {
    ...quiz,
    questions: quiz.questions.map((q) => ({ ...q, options: safeJson<string[]>(q.options, []) })),
  };
}

export async function createQuizAction(input: unknown) {
  const userId = await requireUserId();
  const data = QuizCreateSchema.parse(input);
  if (data.noteId) {
    IdSchema.parse(data.noteId);
    const owns = await prisma.studyNote.findFirst({
      where: { id: data.noteId, userId },
      select: { id: true },
    });
    if (!owns) throw new Error("NOT_FOUND");
  }
  const quiz = await prisma.quiz.create({
    data: {
      userId,
      noteId: data.noteId || null,
      title: data.title,
      questions: {
        create: data.questions.map((q, i) => ({
          type: q.type,
          prompt: q.prompt,
          options: JSON.stringify(q.options ?? []),
          correctAnswer: q.correctAnswer,
          explanation: q.explanation || null,
          orderIndex: i,
        })),
      },
    },
  });
  revalidatePath("/quizzes");
  return quiz.id;
}

export async function deleteQuizAction(id: string) {
  IdSchema.parse(id);
  const userId = await requireUserId();
  const result = await prisma.quiz.deleteMany({ where: { id, userId } });
  if (result.count === 0) throw new Error("NOT_FOUND");
  revalidatePath("/quizzes");
}

export async function submitQuizAttemptAction(quizId: string, input: unknown) {
  IdSchema.parse(quizId);
  const userId = await requireUserId();
  const { answers } = SubmitSchema.parse(input);
  const quiz = await prisma.quiz.findFirst({
    where: { id: quizId, userId },
    include: { questions: true },
  });
  if (!quiz) throw new Error("NOT_FOUND");

  let correct = 0;
  const details: Array<{ questionId: string; given: string; correct: string; isCorrect: boolean }> =
    [];
  for (const q of quiz.questions) {
    const given = (answers[q.id] ?? "").trim();
    const expected = q.correctAnswer.trim();
    const isCorrect =
      q.type === "short_answer"
        ? normalizeAnswer(given) === normalizeAnswer(expected)
        : given.toLowerCase() === expected.toLowerCase();
    if (isCorrect) correct++;
    details.push({ questionId: q.id, given, correct: expected, isCorrect });
  }
  const score = quiz.questions.length ? Math.round((correct / quiz.questions.length) * 100) : 0;

  const attempt = await prisma.quizAttempt.create({
    data: {
      quizId,
      userId,
      score,
      answers: JSON.stringify(answers),
    },
  });

  revalidatePath("/quizzes");
  revalidatePath(`/quizzes/${quizId}`);
  return { attemptId: attempt.id, score, correct, total: quiz.questions.length, details };
}
