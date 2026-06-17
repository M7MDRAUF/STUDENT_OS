"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { requireUserId } from "@/lib/auth";
import { createAiClientForUser, logAiUsage } from "@/lib/ai/factory";
import { generateValidatedJson } from "@/lib/ai/json";
import { PlanOutputSchema, type PlanOutput } from "@/lib/ai/schemas";
import { PLANNER_SYSTEM, plannerUserPrompt } from "@/lib/ai/prompts";
import { AiUnavailableError, type AiProviderClient } from "@/lib/ai/types";

import { startOfDay } from "@/lib/utils";
import { GeneratePlanInputSchema, type GeneratePlanInput } from "@/lib/validations";
import { rateLimit } from "@/lib/rate-limit";

export type ActionResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: { code: string; message: string } };

export async function generatePlanAction(
  input: unknown,
): Promise<ActionResult<{ planId: string; plan: PlanOutput }>> {
  const userId = await requireUserId();
  const limiter = rateLimit(`ai:${userId}`, { limit: 15, windowMs: 60000 });
  if (!limiter.success) {
    return {
      ok: false,
      error: { code: "RATE_LIMIT", message: "Too many requests. Please try again later." },
    };
  }
  const inputData = GeneratePlanInputSchema.parse(input);
  const planDate = startOfDay(new Date(inputData.date));
  const horizon = new Date(planDate);
  horizon.setDate(horizon.getDate() + 7);

  const [settings, tasksRaw, habits] = await Promise.all([
    prisma.userSettings.findUnique({ where: { userId } }),
    prisma.task.findMany({
      where: {
        userId,
        status: { in: ["TODO", "IN_PROGRESS"] },
        OR: [{ dueDate: null }, { dueDate: { lte: horizon } }],
      },
      take: 100,
    }),
    inputData.includeHabits
      ? prisma.habit.findMany({ where: { userId } })
      : Promise.resolve([] as Array<{ id: string; name: string }>),
  ]);

  // Sort tasks in memory: URGENT (4) > HIGH (3) > MEDIUM (2) > LOW (1)
  const priorityWeight: Record<string, number> = {
    URGENT: 4,
    HIGH: 3,
    MEDIUM: 2,
    LOW: 1,
  };

  const sortedTasks = tasksRaw.sort((a, b) => {
    const wA = priorityWeight[a.priority] ?? 0;
    const wB = priorityWeight[b.priority] ?? 0;
    if (wA !== wB) return wB - wA; // Descending
    if (!a.dueDate && !b.dueDate) return 0;
    if (!a.dueDate) return 1; // Undated tasks go last
    if (!b.dueDate) return -1;
    return a.dueDate.getTime() - b.dueDate.getTime();
  });

  const tasks = sortedTasks.slice(0, 40);

  const tasksPayload = tasks.map((t) => ({
    id: t.id,
    title: t.title,
    priority: t.priority,
    dueDate: t.dueDate ? t.dueDate.toISOString() : null,
    estimatedMinutes: t.estimatedMinutes ?? null,
    energyLevel: t.energyLevel,
    course: t.course ?? null,
  }));
  const habitsPayload = habits.map((h) => ({ id: h.id, name: h.name }));

  const t0 = Date.now();
  let client: AiProviderClient | null = null;
  try {
    client = await createAiClientForUser(userId);
    const { data, usage } = await generateValidatedJson(client, PlanOutputSchema, {
      system: PLANNER_SYSTEM,
      prompt: plannerUserPrompt({
        startTime: settings?.dailyPlanningStart ?? "09:00",
        endTime: settings?.dailyPlanningEnd ?? "18:00",
        breakEveryMinutes: settings?.breakEveryMinutes ?? 90,
        energyLevel: inputData.energyLevel ?? "MEDIUM",
        userInstruction: inputData.userInstruction,
        tasksJson: JSON.stringify({ tasks: tasksPayload, habits: habitsPayload }, null, 2),
        focusBlocks: inputData.focusBlocks,
      }),
      temperature: 0.3,
      maxTokens: 2000,
    });

    const plan = await prisma.aiPlan.create({
      data: {
        userId,
        provider: client.name,
        model: client.model,
        date: planDate,
        input: JSON.stringify({ input, tasks: tasksPayload, habits: habitsPayload }),
        output: JSON.stringify(data),
      },
    });

    await logAiUsage({
      userId,
      provider: client.name,
      model: client.model,
      feature: "daily_plan",
      promptTokens: usage?.promptTokens,
      completionTokens: usage?.completionTokens,
      durationMs: Date.now() - t0,
      success: true,
    });

    revalidatePath("/planner");
    return { ok: true, data: { planId: plan.id, plan: data } };
  } catch (err) {
    const isAiErr = err instanceof AiUnavailableError;
    const code = isAiErr ? err.code : "UNKNOWN";
    const message = err instanceof Error ? err.message : String(err);
    await logAiUsage({
      userId,
      provider: client?.name ?? "unknown",
      model: client?.model ?? "unknown",
      feature: "daily_plan",
      durationMs: Date.now() - t0,
      success: false,
      error: `${code}: ${message}`,
    });
    return { ok: false, error: { code, message } };
  }
}
