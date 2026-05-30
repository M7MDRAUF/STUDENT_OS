"use server";
import { prisma } from "@/lib/db";
import { requireUserId } from "@/lib/auth";
import { startOfDay, startOfMonth, endOfMonth, clamp } from "@/lib/utils";
import { computeProductivityScore } from "@/lib/analytics";

function toNum(v: unknown): number {
  if (v === null || v === undefined) return 0;
  if (typeof v === "number") return v;
  if (typeof v === "string") return parseFloat(v) || 0;
  return parseFloat((v as { toString(): string }).toString()) || 0;
}

export interface AnalyticsData {
  productivity7d: number;
  productivity30d: number;

  // Tasks
  taskCompletionRate7d: number; // 0-100
  tasksCompleted7d: number;
  tasksDue7d: number;
  avgTaskDurationMin: number | null;
  tasksByDay: Array<{ day: string; completed: number; created: number }>;

  // Habits
  overallHabitRate30d: number; // 0-100
  habits: Array<{ id: string; name: string; streak: number; rate30d: number }>;

  // Finance (current month)
  monthIncome: number;
  monthExpense: number;
  monthNet: number;
  byCategory: Array<{ category: string; expense: number }>;

  // Study
  totalNotes: number;
  notesThisMonth: number;
  totalFlashcards: number;
  flashcardsReviewedThisWeek: number;
  quizzesThisMonth: number;
}

export async function loadAnalyticsAction(): Promise<{ ok: true; data: AnalyticsData } | { ok: false; error: string }> {
  try {
    const userId = await requireUserId();
    const now = new Date();
    const today = startOfDay(now);

    // 7-day window
    const since7 = new Date(today);
    since7.setDate(since7.getDate() - 6);

    // 30-day window
    const since30 = new Date(today);
    since30.setDate(since30.getDate() - 29);

    // Current week for flashcards
    const sinceWeek = new Date(today);
    sinceWeek.setDate(sinceWeek.getDate() - 6);

    const monthStart = startOfMonth(now);
    const monthEnd = endOfMonth(now);

    const [
      productivity7d,
      productivity30d,
      tasks7d,
      dueCompleted7d,
      allCompletedTasks,
      habits,
      habitLogs30d,
      monthTxs,
      totalNotes,
      notesThisMonth,
      totalFlashcards,
      flashcardReviews,
      quizzesThisMonth,
    ] = await Promise.all([
      computeProductivityScore(userId, 7),
      computeProductivityScore(userId, 30),

      // All tasks in 7d window (created or due)
      prisma.task.findMany({
        where: { userId, createdAt: { gte: since7 } },
        select: { status: true, completedAt: true, createdAt: true, estimatedMinutes: true },
      }),

      // Tasks that were due in 7d AND completed
      prisma.task.findMany({
        where: { userId, status: "DONE", dueDate: { gte: since7 } },
        select: { completedAt: true, dueDate: true },
      }),

      // All completed tasks with duration for avg calculation (30d)
      prisma.task.findMany({
        where: { userId, status: "DONE", completedAt: { gte: since30 }, estimatedMinutes: { not: null } },
        select: { estimatedMinutes: true },
      }),

      // Habits with recent logs for streak calculation
      prisma.habit.findMany({
        where: { userId },
        orderBy: { createdAt: "asc" },
        select: { id: true, name: true },
      }),

      // Habit logs in 30d
      prisma.habitLog.findMany({
        where: { userId, date: { gte: since30 }, completed: true },
        select: { habitId: true, date: true },
      }),

      // Monthly transactions
      prisma.transaction.findMany({
        where: { userId, date: { gte: monthStart, lte: monthEnd } },
        select: { type: true, amount: true, category: true },
      }),

      // Note counts
      prisma.studyNote.count({ where: { userId } }),
      prisma.studyNote.count({ where: { userId, createdAt: { gte: monthStart } } }),

      // Flashcard counts
      prisma.flashcard.count({ where: { userId } }),

      // Flashcard reviews this week
      prisma.flashcard.count({
        where: { userId, lastReviewedAt: { gte: sinceWeek } },
      }),

      // Quiz attempts this month
      prisma.quizAttempt.count({
        where: { userId, createdAt: { gte: monthStart } },
      }),
    ]);

    // --- Tasks by day (last 7 days) ---
    const dayMap: Record<string, { completed: number; created: number }> = {};
    for (let i = 0; i < 7; i++) {
      const d = new Date(since7);
      d.setDate(d.getDate() + i);
      const key = d.toLocaleDateString("en-US", { weekday: "short", month: "numeric", day: "numeric" });
      dayMap[key] = { completed: 0, created: 0 };
    }
    for (const t of tasks7d) {
      const createdKey = new Date(t.createdAt).toLocaleDateString("en-US", { weekday: "short", month: "numeric", day: "numeric" });
      if (dayMap[createdKey]) dayMap[createdKey].created++;
      if (t.status === "DONE" && t.completedAt) {
        const doneKey = new Date(t.completedAt).toLocaleDateString("en-US", { weekday: "short", month: "numeric", day: "numeric" });
        if (dayMap[doneKey]) dayMap[doneKey].completed++;
      }
    }
    const tasksByDay = Object.entries(dayMap).map(([day, v]) => ({ day, ...v }));

    // --- Task completion rate ---
    const tasksCompleted7d = tasks7d.filter((t) => t.status === "DONE").length;
    const tasksDue7d = dueCompleted7d.length + tasks7d.filter((t) => t.status !== "DONE" && t.status !== "ARCHIVED").length;
    const taskCompletionRate7d = tasksDue7d > 0 ? Math.round((tasksCompleted7d / tasksDue7d) * 100) : 0;

    // --- Avg task duration ---
    const avgTaskDurationMin =
      allCompletedTasks.length > 0
        ? Math.round(allCompletedTasks.reduce((s, t) => s + (t.estimatedMinutes ?? 0), 0) / allCompletedTasks.length)
        : null;

    // --- Habit streaks and rates ---
    const logsByHabit: Record<string, Set<number>> = {};
    for (const log of habitLogs30d) {
      if (!logsByHabit[log.habitId]) logsByHabit[log.habitId] = new Set();
      logsByHabit[log.habitId].add(startOfDay(log.date).getTime());
    }

    function computeStreak(habitId: string): number {
      const dates = logsByHabit[habitId];
      if (!dates || dates.size === 0) return 0;
      let streak = 0;
      const cursor = startOfDay(new Date());
      if (!dates.has(cursor.getTime())) {
        cursor.setDate(cursor.getDate() - 1);
        if (!dates.has(cursor.getTime())) return 0;
      }
      while (dates.has(cursor.getTime())) {
        streak++;
        cursor.setDate(cursor.getDate() - 1);
      }
      return streak;
    }

    const habitMetrics = habits.map((h) => {
      const logs = logsByHabit[h.id];
      const logsCount = logs?.size ?? 0;
      const rate30d = Math.round(clamp(logsCount / 30, 0, 1) * 100);
      const streak = computeStreak(h.id);
      return { id: h.id, name: h.name, streak, rate30d };
    });

    const totalPossibleHabitDays = habits.length * 30;
    const totalCompletedHabitDays = habitLogs30d.length;
    const overallHabitRate30d =
      totalPossibleHabitDays > 0
        ? Math.round(clamp(totalCompletedHabitDays / totalPossibleHabitDays, 0, 1) * 100)
        : 0;

    // --- Finance ---
    let monthIncome = 0;
    let monthExpense = 0;
    const categoryMap: Record<string, number> = {};
    for (const t of monthTxs) {
      const amt = toNum(t.amount);
      if (t.type === "INCOME") {
        monthIncome += amt;
      } else {
        monthExpense += amt;
        categoryMap[t.category] = (categoryMap[t.category] ?? 0) + amt;
      }
    }
    const byCategory = Object.entries(categoryMap)
      .sort((a, b) => b[1] - a[1])
      .map(([category, expense]) => ({ category, expense }));

    return {
      ok: true,
      data: {
        productivity7d,
        productivity30d,
        taskCompletionRate7d,
        tasksCompleted7d,
        tasksDue7d,
        avgTaskDurationMin,
        tasksByDay,
        overallHabitRate30d,
        habits: habitMetrics,
        monthIncome,
        monthExpense,
        monthNet: monthIncome - monthExpense,
        byCategory,
        totalNotes,
        notesThisMonth,
        totalFlashcards,
        flashcardsReviewedThisWeek: flashcardReviews,
        quizzesThisMonth,
      },
    };
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Failed to load analytics";
    return { ok: false, error: msg };
  }
}
