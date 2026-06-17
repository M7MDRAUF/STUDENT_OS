"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { requireUserId } from "@/lib/auth";
import { createAiClientForUser, logAiUsage } from "@/lib/ai/factory";
import { generateValidatedJson } from "@/lib/ai/json";
import { WeeklyReportOutputSchema, type WeeklyReportOutput } from "@/lib/ai/schemas";
import { WEEKLY_REPORT_SYSTEM, weeklyReportUserPrompt } from "@/lib/ai/prompts";
import { AiUnavailableError, type AiProviderClient } from "@/lib/ai/types";

import { z } from "zod";
import { startOfDay } from "@/lib/utils";
import { rateLimit } from "@/lib/rate-limit";

export type ActionResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: { code: string; message: string } };

export async function generateWeeklyReportAction(weekStart?: string): Promise<
  ActionResult<{
    reportId: string;
    weekStart: string;
    weekEnd: string;
    report: WeeklyReportOutput;
    markdown: string;
  }>
> {
  const userId = await requireUserId();
  const limiter = rateLimit(`ai:${userId}`, { limit: 15, windowMs: 60000 });
  if (!limiter.success) {
    return {
      ok: false,
      error: { code: "RATE_LIMIT", message: "Too many requests. Please try again later." },
    };
  }

  let parsedDate: Date;
  if (weekStart) {
    const parsed = z.string().safeParse(weekStart);
    if (!parsed.success) {
      return { ok: false, error: { code: "INVALID_INPUT", message: "Invalid date format." } };
    }
    parsedDate = new Date(parsed.data);
    if (isNaN(parsedDate.getTime())) {
      return { ok: false, error: { code: "INVALID_INPUT", message: "Invalid date value." } };
    }
  } else {
    parsedDate = new Date();
  }

  const end = startOfDay(parsedDate);
  if (weekStart) end.setDate(end.getDate() + 6);
  const start = new Date(end);
  start.setDate(start.getDate() - 6);
  // Exclusive upper bound for range queries so the `end` day is included.
  const queryEnd = new Date(end);
  queryEnd.setDate(queryEnd.getDate() + 1);

  const [completedTasks, openTasks, habitLogs, transactions] = await Promise.all([
    prisma.task.findMany({
      where: { userId, status: "DONE", completedAt: { gte: start, lt: queryEnd } },
      select: {
        id: true,
        title: true,
        priority: true,
        course: true,
        actualMinutes: true,
        estimatedMinutes: true,
        completedAt: true,
      },
    }),
    prisma.task.count({
      where: { userId, status: { in: ["TODO", "IN_PROGRESS"] } },
    }),
    prisma.habitLog.findMany({
      where: { userId, date: { gte: start, lt: queryEnd } },
      include: { habit: { select: { name: true } } },
    }),
    prisma.transaction.findMany({
      where: { userId, date: { gte: start, lt: queryEnd } },
      select: { type: true, amount: true, category: true },
    }),
  ]);

  const studyMinutes = completedTasks.reduce(
    (sum, t) => sum + (t.actualMinutes ?? t.estimatedMinutes ?? 0),
    0,
  );
  const habitSummary = habitLogs.reduce<Record<string, { completed: number; total: number }>>(
    (acc, log) => {
      const name = log.habit.name;
      if (!acc[name]) acc[name] = { completed: 0, total: 0 };
      acc[name].total += 1;
      if (log.completed) acc[name].completed += 1;
      return acc;
    },
    {},
  );
  const finance = transactions.reduce(
    (acc, t) => {
      const amt = Number(t.amount);
      if (t.type === "INCOME") acc.income += amt;
      else acc.expense += amt;
      acc.byCategory[t.category] =
        (acc.byCategory[t.category] ?? 0) + (t.type === "EXPENSE" ? amt : 0);
      return acc;
    },
    { income: 0, expense: 0, byCategory: {} as Record<string, number> },
  );

  const dataPayload = {
    weekStart: start.toISOString(),
    weekEnd: end.toISOString(),
    tasks: {
      completedCount: completedTasks.length,
      openCount: openTasks,
      totalStudyMinutes: studyMinutes,
      sample: completedTasks.slice(0, 20).map((t) => ({
        title: t.title,
        priority: t.priority,
        course: t.course,
        minutes: t.actualMinutes ?? t.estimatedMinutes ?? 0,
      })),
    },
    habits: habitSummary,
    finance,
  };

  const t0 = Date.now();
  let client: AiProviderClient | null = null;
  try {
    client = await createAiClientForUser(userId);
    const { data, usage } = await generateValidatedJson(client, WeeklyReportOutputSchema, {
      system: WEEKLY_REPORT_SYSTEM,
      prompt: weeklyReportUserPrompt({ dataJson: JSON.stringify(dataPayload, null, 2) }),
      temperature: 0.3,
      maxTokens: 2000,
    });

    const markdown =
      `# Weekly Report (${start.toISOString().slice(0, 10)} - ${end.toISOString().slice(0, 10)})\n\n` +
      `${data.summary}\n\n` +
      `## Wins\n${data.wins.map((w) => `- ${w}`).join("\n")}\n\n` +
      `## Weak Spots\n${data.weakSpots.map((w) => `- ${w}`).join("\n")}\n\n` +
      `## Patterns\n${data.patterns.map((w) => `- ${w}`).join("\n")}\n\n` +
      `## Recommendations\n${data.recommendations.map((w) => `- ${w}`).join("\n")}\n\n` +
      `## Next Week Focus\n${data.nextWeekFocus.map((w) => `- ${w}`).join("\n")}\n`;

    const report = await prisma.aiReport.create({
      data: {
        userId,
        provider: client.name,
        model: client.model,
        weekStart: start,
        weekEnd: end,
        input: JSON.stringify(dataPayload),
        output: JSON.stringify(data),
        markdown,
      },
    });

    await logAiUsage({
      userId,
      provider: client.name,
      model: client.model,
      feature: "weekly_report",
      promptTokens: usage?.promptTokens,
      completionTokens: usage?.completionTokens,
      durationMs: Date.now() - t0,
      success: true,
    });

    revalidatePath("/reports");
    return {
      ok: true,
      data: {
        reportId: report.id,
        weekStart: start.toISOString(),
        weekEnd: end.toISOString(),
        report: data,
        // Return the canonical server-built markdown so the client renders the
        // same 6 sections that are persisted (no client-side rebuild drift).
        markdown,
      },
    };
  } catch (err) {
    const code = err instanceof AiUnavailableError ? err.code : "UNKNOWN";
    const message = err instanceof Error ? err.message : String(err);
    await logAiUsage({
      userId,
      provider: client?.name ?? "unknown",
      model: client?.model ?? "unknown",
      feature: "weekly_report",
      durationMs: Date.now() - t0,
      success: false,
      error: `${code}: ${message}`,
    });
    return { ok: false, error: { code, message } };
  }
}
