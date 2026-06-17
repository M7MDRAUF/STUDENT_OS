import { prisma } from "@/lib/db";
import {
  startOfDay,
  startOfWeek,
  endOfWeek,
  startOfMonth,
  endOfMonth,
  parseTags,
  clamp,
  toNum,
} from "@/lib/utils";

/**
 * Productivity score 0-100.
 * Weights (sum to 100):
 *   task volume           20  (completed tasks/day, cap at 5/day average)
 *   on-time rate          20  (DONE by dueDate, or still-open and not yet overdue)
 *   habit completion      25  (logged completions / possible, over last N days)
 *   study time            20  (estimatedMinutes of done tasks, cap 120 min/day)
 *   finance health        15  (budget adherence this month; full marks if no budgets)
 */
export async function computeProductivityScore(
  userId: string,
  days = 7,
  preloaded?: { habits?: Array<{ id: string }> },
): Promise<number> {
  const since = startOfDay(new Date());
  since.setDate(since.getDate() - (days - 1));

  const [doneTasks, dueTasksInWindow, habits, habitLogs, budgets, transactions] = await Promise.all(
    [
      prisma.task.findMany({
        where: { userId, status: "DONE", completedAt: { gte: since } },
        select: { completedAt: true, dueDate: true, estimatedMinutes: true },
      }),
      prisma.task.findMany({
        where: { userId, dueDate: { gte: since } },
        select: { status: true, completedAt: true, dueDate: true },
      }),
      preloaded?.habits
        ? Promise.resolve(preloaded.habits)
        : prisma.habit.findMany({ where: { userId }, select: { id: true } }),
      prisma.habitLog.findMany({
        where: { userId, date: { gte: since }, completed: true },
        select: { habitId: true, date: true },
      }),
      prisma.budget.findMany({ where: { userId } }),
      prisma.transaction.findMany({
        where: { userId, date: { gte: startOfMonth(new Date()) }, type: "EXPENSE" },
        select: { amount: true, category: true },
      }),
    ],
  );

  // 1. Tasks completed & volume (20% of score)
  const tasksPerDay = doneTasks.length / days;
  const volumeScore = clamp(tasksPerDay / 5, 0, 1) * 20;

  // 2. On-time rate (20% of score)
  let onTime = 0;
  const nowTime = Date.now();
  for (const t of dueTasksInWindow) {
    if (t.status === "DONE" && t.completedAt && t.dueDate && t.completedAt <= t.dueDate) {
      onTime++;
    } else if (t.status !== "DONE" && t.dueDate && t.dueDate.getTime() > nowTime) {
      onTime++;
    }
  }
  const onTimeRate = dueTasksInWindow.length ? onTime / dueTasksInWindow.length : 1;
  const onTimeScore = onTimeRate * 20;

  const tasksScore = volumeScore + onTimeScore;

  // 3. Habit completion (25% of score)
  const possible = habits.length * days;
  const habitRate = possible ? habitLogs.length / possible : 0;
  const habitScore = clamp(habitRate, 0, 1) * 25;

  // 4. Study time (20% of score): avg estimatedMinutes per day, cap 120
  const totalMinutes = doneTasks.reduce((s, t) => s + (t.estimatedMinutes ?? 0), 0);
  const avgMinutesPerDay = totalMinutes / days;
  const studyScore = clamp(avgMinutesPerDay / 120, 0, 1) * 20;

  // 5. Finance Health (15% of score)
  let financeScore = 15; // default to 100% if no budgets configured
  if (budgets.length > 0) {
    const categorySpent: Record<string, number> = {};
    for (const t of transactions) {
      categorySpent[t.category] = (categorySpent[t.category] ?? 0) + toNum(t.amount);
    }
    let budgetScoreSum = 0;
    for (const b of budgets) {
      const limit = toNum(b.monthlyLimit);
      const spent = categorySpent[b.category] ?? 0;
      if (limit > 0) {
        const pct = spent / limit;
        const score = pct <= 1 ? 100 : Math.max(0, 100 - (pct - 1) * 100);
        budgetScoreSum += score;
      } else {
        budgetScoreSum += 100;
      }
    }
    financeScore = (budgetScoreSum / budgets.length / 100) * 15;
  }

  return Math.round(tasksScore + habitScore + studyScore + financeScore);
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

  const [todaysRaw, overdue, habits, todaysLogs, notes, monthTxs, latestPlan] = await Promise.all([
    prisma.task.findMany({
      where: {
        userId,
        status: { in: ["TODO", "IN_PROGRESS"] },
        dueDate: { gte: todayStart, lt: tomorrow },
      },
      take: 30,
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
    prisma.aiPlan.findFirst({
      where: { userId, date: { gte: weekStart, lte: weekEnd } },
      orderBy: { date: "desc" },
    }),
  ]);

  // compute productivity score sequentially, passing preloaded habits to optimize query overlap
  const productivity = await computeProductivityScore(userId, 7, { habits });

  // In-memory sort by priority weight (URGENT > HIGH > MEDIUM > LOW) and then dueDate (asc)
  const priorityWeight: Record<string, number> = {
    URGENT: 4,
    HIGH: 3,
    MEDIUM: 2,
    LOW: 1,
  };

  const todays = todaysRaw
    .sort((a, b) => {
      const wA = priorityWeight[a.priority] ?? 0;
      const wB = priorityWeight[b.priority] ?? 0;
      if (wA !== wB) return wB - wA;
      const tA = a.dueDate?.getTime() ?? 0;
      const tB = b.dueDate?.getTime() ?? 0;
      return tA - tB;
    })
    .slice(0, 10);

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
