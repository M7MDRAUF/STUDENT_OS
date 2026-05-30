"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { requireUserId } from "@/lib/auth";
import { createAiClientForUser, logAiUsage } from "@/lib/ai/factory";
import { generateValidatedJson } from "@/lib/ai/json";
import { PlanOutputSchema, type PlanOutput } from "@/lib/ai/schemas";
import { PLANNER_SYSTEM, plannerUserPrompt } from "@/lib/ai/prompts";
import { AiUnavailableError } from "@/lib/ai/types";

export interface GeneratePlanInput {
  date: string; // ISO date (YYYY-MM-DD)
  focusBlocks?: number;
  includeHabits?: boolean;
  userInstruction?: string;
  energyLevel?: "LOW" | "MEDIUM" | "HIGH";
}

export type ActionResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: { code: string; message: string } };

function startOfDay(d: Date): Date {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
}

export async function generatePlanAction(
  input: GeneratePlanInput,
): Promise<ActionResult<{ planId: string; plan: PlanOutput }>> {
  const userId = await requireUserId();
  const planDate = startOfDay(new Date(input.date));
  const horizon = new Date(planDate);
  horizon.setDate(horizon.getDate() + 7);

  const [settings, tasks, habits] = await Promise.all([
    prisma.userSettings.findUnique({ where: { userId } }),
    prisma.task.findMany({
      where: {
        userId,
        status: { in: ["TODO", "IN_PROGRESS"] },
        OR: [{ dueDate: null }, { dueDate: { lte: horizon } }],
      },
      orderBy: [{ priority: "desc" }, { dueDate: "asc" }],
      take: 40,
    }),
    input.includeHabits
      ? prisma.habit.findMany({ where: { userId } })
      : Promise.resolve([] as Array<{ id: string; name: string }>),
  ]);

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

  const client = await createAiClientForUser(userId);
  const t0 = Date.now();
  try {
    const { data, usage } = await generateValidatedJson(client, PlanOutputSchema, {
      system: PLANNER_SYSTEM,
      prompt: plannerUserPrompt({
        startTime: settings?.dailyPlanningStart ?? "09:00",
        endTime: settings?.dailyPlanningEnd ?? "18:00",
        breakEveryMinutes: settings?.breakEveryMinutes ?? 90,
        energyLevel: input.energyLevel ?? "MEDIUM",
        userInstruction: input.userInstruction,
        tasksJson: JSON.stringify({ tasks: tasksPayload, habits: habitsPayload }, null, 2),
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
      provider: client.name,
      model: client.model,
      feature: "daily_plan",
      durationMs: Date.now() - t0,
      success: false,
      error: `${code}: ${message}`,
    });
    return { ok: false, error: { code, message } };
  }
}
