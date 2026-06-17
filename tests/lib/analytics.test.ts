import { describe, it, expect, vi, beforeEach } from "vitest";
import { computeProductivityScore } from "@/lib/analytics";
import { prisma } from "@/lib/db";

vi.mock("@/lib/db", () => {
  return {
    prisma: {
      task: {
        findMany: vi.fn(),
      },
      habit: {
        findMany: vi.fn(),
      },
      habitLog: {
        findMany: vi.fn(),
      },
      budget: {
        findMany: vi.fn(),
      },
      transaction: {
        findMany: vi.fn(),
      },
    },
  };
});

describe("computeProductivityScore", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("calculates a perfect score (100) when all targets are met", async () => {
    const days = 7;
    // 35 completed tasks over 7 days = 5/day average (caps volumeScore at 20)
    const mockDoneTasks = Array.from({ length: 35 }, () => ({
      completedAt: new Date(),
      dueDate: new Date(Date.now() + 10000),
      estimatedMinutes: 120, // 120 mins/day average (caps studyScore at 20)
    }));

    // All tasks completed on time
    const mockDueTasks = mockDoneTasks.map((t) => ({
      status: "DONE" as const,
      completedAt: t.completedAt,
      dueDate: t.dueDate,
    }));

    // Habits: 1 habit, logged completed for all 7 days (habitScore = 25)
    const mockHabits = [{ id: "h1" }];
    const mockHabitLogs = Array.from({ length: 7 }, (_, i) => ({
      habitId: "h1",
      date: new Date(Date.now() - i * 24 * 60 * 60 * 1000),
    }));

    // Budgets: 1 budget, $100 limit. Transactions: spent $80 (well within budget, financeScore = 15)
    const mockBudgets = [{ id: "b1", category: "Food", monthlyLimit: 100 }];
    const mockTransactions = [{ amount: 80, category: "Food" }];

    vi.mocked(prisma.task.findMany)
      .mockResolvedValueOnce(mockDoneTasks as any) // first call in Promise.all is doneTasks
      .mockResolvedValueOnce(mockDueTasks as any); // second call is dueTasksInWindow
    vi.mocked(prisma.habit.findMany).mockResolvedValue(mockHabits as any);
    vi.mocked(prisma.habitLog.findMany).mockResolvedValue(mockHabitLogs as any);
    vi.mocked(prisma.budget.findMany).mockResolvedValue(mockBudgets as any);
    vi.mocked(prisma.transaction.findMany).mockResolvedValue(mockTransactions as any);

    const score = await computeProductivityScore("user1", days);
    expect(score).toBe(100);
  });

  it("defaults finance component to 15 (100% health) if no budgets are configured", async () => {
    vi.mocked(prisma.task.findMany)
      .mockResolvedValueOnce([])
      .mockResolvedValueOnce([]);
    vi.mocked(prisma.habit.findMany).mockResolvedValue([]);
    vi.mocked(prisma.habitLog.findMany).mockResolvedValue([]);
    vi.mocked(prisma.budget.findMany).mockResolvedValue([]); // no budgets
    vi.mocked(prisma.transaction.findMany).mockResolvedValue([]);

    const score = await computeProductivityScore("user1", 7);
    // Tasks: 0 (volumeScore=0, onTimeScore=20 due to empty default), Habits: 0, Study: 0, Finance: 15 (defaulted) => total 35
    expect(score).toBe(35);
  });

  it("reduces score if tasks are completed late or are overdue", async () => {
    // 7 completed tasks over 7 days = 1/day average (volumeScore = 1/5 * 20 = 4)
    const mockDoneTasks = Array.from({ length: 7 }, () => ({
      completedAt: new Date(Date.now() + 5000), // completed after due date
      dueDate: new Date(Date.now() - 5000),
      estimatedMinutes: 0,
    }));

    // dueTasks: 7 completed late, 3 currently overdue (10 total tasks, 0 on-time)
    const mockDueTasks = [
      ...mockDoneTasks.map((t) => ({
        status: "DONE" as const,
        completedAt: t.completedAt,
        dueDate: t.dueDate,
      })),
      { status: "TODO" as const, completedAt: null, dueDate: new Date(Date.now() - 10000) },
      { status: "IN_PROGRESS" as const, completedAt: null, dueDate: new Date(Date.now() - 10000) },
      { status: "TODO" as const, completedAt: null, dueDate: new Date(Date.now() - 5000) },
    ];

    vi.mocked(prisma.task.findMany)
      .mockResolvedValueOnce(mockDoneTasks as any)
      .mockResolvedValueOnce(mockDueTasks as any);
    vi.mocked(prisma.habit.findMany).mockResolvedValue([]);
    vi.mocked(prisma.habitLog.findMany).mockResolvedValue([]);
    vi.mocked(prisma.budget.findMany).mockResolvedValue([]);
    vi.mocked(prisma.transaction.findMany).mockResolvedValue([]);

    const score = await computeProductivityScore("user1", 7);
    // volumeScore = 4, onTimeScore = 0 (0/10 tasks on time), habits = 0, study = 0, finance = 15 => total 19
    expect(score).toBe(19);
  });

  it("penalizes finance health score when spending exceeds budget limits", async () => {
    vi.mocked(prisma.task.findMany)
      .mockResolvedValueOnce([])
      .mockResolvedValueOnce([]);
    vi.mocked(prisma.habit.findMany).mockResolvedValue([]);
    vi.mocked(prisma.habitLog.findMany).mockResolvedValue([]);
    
    // Budget $100, Spent $150 (150% limit) => finance health score = 100 - (1.5 - 1)*100 = 50%
    // Weight = 15 => score = 7.5, rounded to 8 (other components 0)
    const mockBudgets = [{ id: "b1", category: "Entertainment", monthlyLimit: 100 }];
    const mockTransactions = [{ amount: 150, category: "Entertainment" }];

    vi.mocked(prisma.budget.findMany).mockResolvedValue(mockBudgets as any);
    vi.mocked(prisma.transaction.findMany).mockResolvedValue(mockTransactions as any);

    const score = await computeProductivityScore("user1", 7);
    // Tasks: 0 (volumeScore=0, onTimeScore=20 due to empty default), Habits: 0, Study: 0, Finance: 7.5 => total 27.5 (rounds to 28)
    expect(score).toBe(28);
  });
});
