import { prisma } from "@/lib/db";
import {
  startOfDay,
  startOfWeek,
  endOfWeek,
  startOfMonth,
  endOfMonth,
  parseTags,
  clamp,
} from "@/lib/utils";

function toNum(v: unknown): number {
  if (v === null || v === undefined) return 0;
  if (typeof v === "number") return v;
  if (typeof v === "string") return parseFloat(v) || 0;
  return parseFloat((v as { toString(): string }).toString()) || 0;
}

/**
 * Productivity score 0-100.
 * Weights:
 *   tasks completed       40%  (cap at 5/day average)
 *   on-time rate          20%  (completedAt <= dueDate)
 *   habit completion      25%  (avg over last N days)
 *   study time            15%  (estimatedMinutes of done tasks, cap 120 min/day)
 */
export async function computeProductivityScore(userId: string, days = 7): Promise<number> {
  const since = startOfDay(new Date());
  since.setDate(since.getDate() - (days - 1));

  const [doneTasks, dueTasksInWindow, habits, habitLogs] = await Promise.all([
    prisma.task.findMany({
      where: { userId, status: "DONE", completedAt: { gte: since } },
      select: { completedAt: true, dueDate: true, estimatedMinutes: true },
    }),
    prisma.task.findMany({
      where: { userId, dueDate: { gte: since }, status: "DONE" },
      select: { completedAt: true, dueDate: true },
    }),
    prisma.habit.findMany({ where: { userId }, select: { id: true } }),
    prisma.habitLog.findMany({
      where: { userId, date: { gte: since }, completed: true },
      select: { habitId: true, date: true },
    }),
  ]);

  // Tasks completed (40%)
  const tasksPerDay = doneTasks.length / days;
  const tasksScore = clamp(tasksPerDay / 5, 0, 1) * 40;

  // On-time rate (20%)
  let onTime = 0;
  for (const t of dueTasksInWindow) {
    if (t.completedAt && t.dueDate && t.completedAt <= t.dueDate) onTime++;
  }
  const onTimeRate = dueTasksInWindow.length ? onTime / dueTasksInWindow.length : 1;
  const onTimeScore = onTimeRate * 20;

  // Habit completion (25%)
  const possible = habits.length * days;
  const habitRate = possible ? habitLogs.length / possible : 0;
  const habitScore = clamp(habitRate, 0, 1) * 25;

  // Study time (15%): avg estimatedMinutes per day, cap 120
  const totalMinutes = doneTasks.reduce((s, t) => s + (t.estimatedMinutes ?? 0), 0);
  const avgMinutesPerDay = totalMinutes / days;
  const studyScore = clamp(avgMinutesPerDay / 120, 0, 1) * 15;

  return Math.round(tasksScore + onTimeScore + habitScore + studyScore);
}

export interface DashboardData {
  todaysTasks: Array<{
    id: string;
    title: string;
    priority: string;
    dueDate: Date | null;
    status: string;
    estimatedMinutes: number | null;
  }>;
  overdueTasks: Array<{ id: string; title: string; dueDate: Date | null; priority: string }>;
  todayHabits: Array<{ id: string; name: string; completedToday: boolean }>;
  weekProductivity: number;
  recentNotes: Array<{ id: string; title: string; updatedAt: Date; tags: string[] }>;
  monthSpend: { income: number; expense: number; net: number };
  plannerSnippet: { date: Date; output: unknown } | null;
}

export async function getDashboardData(userId: string): Promise<DashboardData> {
  const todayStart = startOfDay(new Date());
  const tomorrow = new Date(todayStart);
  tomorrow.setDate(tomorrow.getDate() + 1);
  const monthStart = startOfMonth(new Date());
  const monthEnd = endOfMonth(new Date());
  const weekStart = startOfWeek();
  const weekEnd = endOfWeek();

  const [
    todays,
    overdue,
    habits,
    todaysLogs,
    notes,
    monthTxs,
    productivity,
    latestPlan,
  ] = await Promise.all([
    prisma.task.findMany({
      where: {
        userId,
        status: { in: ["TODO", "IN_PROGRESS"] },
        OR: [
          { dueDate: { gte: todayStart, lt: tomorrow } },
          { dueDate: null },
        ],
      },
      orderBy: [{ priority: "desc" }, { dueDate: "asc" }],
      take: 10,
      select: {
        id: true,
        title: true,
        priority: true,
        dueDate: true,
        status: true,
        estimatedMinutes: true,
      },
    }),
    prisma.task.findMany({
      where: {
        userId,
        status: { in: ["TODO", "IN_PROGRESS"] },
        dueDate: { lt: todayStart },
      },
      orderBy: { dueDate: "asc" },
      take: 10,
      select: { id: true, title: true, dueDate: true, priority: true },
    }),
    prisma.habit.findMany({
      where: { userId },
      orderBy: { createdAt: "asc" },
      select: { id: true, name: true },
    }),
    prisma.habitLog.findMany({
      where: { userId, date: todayStart, completed: true },
      select: { habitId: true },
    }),
    prisma.studyNote.findMany({
      where: { userId },
      orderBy: { updatedAt: "desc" },
      take: 5,
      select: { id: true, title: true, updatedAt: true, tags: true },
    }),
    prisma.transaction.findMany({
      where: { userId, date: { gte: monthStart, lte: monthEnd } },
      select: { type: true, amount: true },
    }),
    computeProductivityScore(userId, 7),
    prisma.aiPlan.findFirst({
      where: { userId, date: { gte: weekStart, lte: weekEnd } },
      orderBy: { date: "desc" },
    }),
  ]);

  const completedHabitIds = new Set(todaysLogs.map((l) => l.habitId));
  const todayHabits = habits.map((h) => ({
    id: h.id,
    name: h.name,
    completedToday: completedHabitIds.has(h.id),
  }));

  let income = 0;
  let expense = 0;
  for (const t of monthTxs) {
    const amt = toNum(t.amount);
    if (t.type === "INCOME") income += amt;
    else expense += amt;
  }

  let plannerSnippet: DashboardData["plannerSnippet"] = null;
  if (latestPlan) {
    try {
      plannerSnippet = { date: latestPlan.date, output: JSON.parse(latestPlan.output) };
    } catch {
      plannerSnippet = { date: latestPlan.date, output: latestPlan.output };
    }
  }

  return {
    todaysTasks: todays,
    overdueTasks: overdue,
    todayHabits,
    weekProductivity: productivity,
    recentNotes: notes.map((n) => ({ ...n, tags: parseTags(n.tags) })),
    monthSpend: { income, expense, net: income - expense },
    plannerSnippet,
  };
}
