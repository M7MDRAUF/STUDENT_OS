"use server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { requireUserId } from "@/lib/auth";
import { HabitCreateSchema, HabitUpdateSchema, IdSchema } from "@/lib/validations";
import { startOfDay } from "@/lib/utils";

export async function listHabitsAction() {
  const userId = await requireUserId();
  const since = startOfDay(new Date());
  since.setDate(since.getDate() - 13);
  const habits = await prisma.habit.findMany({
    where: { userId },
    orderBy: { createdAt: "asc" },
    include: {
      logs: {
        where: { date: { gte: since } },
        orderBy: { date: "asc" },
      },
    },
  });
  return habits;
}

export async function createHabitAction(input: unknown) {
  const userId = await requireUserId();
  const data = HabitCreateSchema.parse(input);
  const habit = await prisma.habit.create({
    data: {
      userId,
      name: data.name,
      description: data.description || null,
      frequency: data.frequency,
      targetCount: data.targetCount,
      color: data.color || null,
      icon: data.icon || null,
    },
  });
  revalidatePath("/habits");
  revalidatePath("/dashboard");
  return habit.id;
}

export async function updateHabitAction(id: string, input: unknown) {
  IdSchema.parse(id);
  const userId = await requireUserId();
  const data = HabitUpdateSchema.parse(input);
  const result = await prisma.habit.updateMany({
    where: { id, userId },
    data: {
      ...(data.name !== undefined && { name: data.name }),
      ...(data.description !== undefined && { description: data.description || null }),
      ...(data.frequency !== undefined && { frequency: data.frequency }),
      ...(data.targetCount !== undefined && { targetCount: data.targetCount }),
      ...(data.color !== undefined && { color: data.color || null }),
      ...(data.icon !== undefined && { icon: data.icon || null }),
    },
  });
  if (result.count === 0) throw new Error("NOT_FOUND");
  revalidatePath("/habits");
  revalidatePath("/dashboard");
}

export async function deleteHabitAction(id: string) {
  IdSchema.parse(id);
  const userId = await requireUserId();
  // Schema has no archived field; perform hard delete (cascades logs)
  const result = await prisma.habit.deleteMany({ where: { id, userId } });
  if (result.count === 0) throw new Error("NOT_FOUND");
  revalidatePath("/habits");
  revalidatePath("/dashboard");
}

async function computeCurrentStreak(habitId: string, userId: string): Promise<number> {
  const logs = await prisma.habitLog.findMany({
    where: { habitId, userId, completed: true },
    orderBy: { date: "desc" },
    take: 365,
  });
  if (logs.length === 0) return 0;
  let streak = 0;
  const cursor = startOfDay(new Date());
  const set = new Set(logs.map((l) => startOfDay(l.date).getTime()));
  // Allow streak to count from today OR yesterday (if not done today yet)
  if (!set.has(cursor.getTime())) {
    cursor.setDate(cursor.getDate() - 1);
    if (!set.has(cursor.getTime())) return 0;
  }
  while (set.has(cursor.getTime())) {
    streak++;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

export async function toggleHabitLogAction(habitId: string, date: Date | string) {
  IdSchema.parse(habitId);
  const userId = await requireUserId();
  const owns = await prisma.habit.findFirst({ where: { id: habitId, userId } });
  if (!owns) throw new Error("NOT_FOUND");
  const day = startOfDay(date);
  const existing = await prisma.habitLog.findUnique({
    where: { habitId_date: { habitId, date: day } },
  });
  if (existing) {
    await prisma.habitLog.updateMany({
      where: { id: existing.id, userId },
      data: { completed: !existing.completed },
    });
  } else {
    await prisma.habitLog.create({
      data: { habitId, userId, date: day, completed: true, count: 1 },
    });
  }
  const streak = await computeCurrentStreak(habitId, userId);
  revalidatePath("/habits");
  revalidatePath("/dashboard");
  return { streak };
}

export async function getHabitStatsAction(habitId: string) {
  IdSchema.parse(habitId);
  const userId = await requireUserId();
  const owns = await prisma.habit.findFirst({ where: { id: habitId, userId } });
  if (!owns) throw new Error("NOT_FOUND");

  const since30 = startOfDay(new Date());
  since30.setDate(since30.getDate() - 29);
  const logs30 = await prisma.habitLog.findMany({
    where: { habitId, userId, date: { gte: since30 }, completed: true },
  });
  const completionRate = Math.round((logs30.length / 30) * 100);

  const allLogs = await prisma.habitLog.findMany({
    where: { habitId, userId, completed: true },
    orderBy: { date: "asc" },
  });
  let longest = 0;
  let run = 0;
  let prev: number | null = null;
  for (const l of allLogs) {
    const t = startOfDay(l.date).getTime();
    if (prev !== null && t - prev === 86400000) {
      run++;
    } else {
      run = 1;
    }
    if (run > longest) longest = run;
    prev = t;
  }

  const currentStreak = await computeCurrentStreak(habitId, userId);
  return { completionRate, currentStreak, longestStreak: longest };
}
