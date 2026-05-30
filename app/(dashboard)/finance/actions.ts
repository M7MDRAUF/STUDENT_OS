"use server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { requireUserId } from "@/lib/auth";
import {
  TransactionCreateSchema,
  TransactionUpdateSchema,
  BudgetCreateSchema,
} from "@/lib/validations";
import { startOfMonth, endOfMonth } from "@/lib/utils";

function toNum(v: unknown): number {
  if (v === null || v === undefined) return 0;
  if (typeof v === "number") return v;
  if (typeof v === "string") return parseFloat(v) || 0;
  // Decimal-like
  const s = (v as { toString(): string }).toString();
  return parseFloat(s) || 0;
}

export async function listTransactionsAction(filters?: {
  month?: Date | string;
  category?: string;
  type?: "INCOME" | "EXPENSE";
}) {
  const userId = await requireUserId();
  const where: Record<string, unknown> = { userId };
  if (filters?.month) {
    const ref = new Date(filters.month);
    where.date = { gte: startOfMonth(ref), lte: endOfMonth(ref) };
  }
  if (filters?.category) where.category = filters.category;
  if (filters?.type) where.type = filters.type;
  const rows = await prisma.transaction.findMany({
    where,
    orderBy: { date: "desc" },
    take: 500,
  });
  return rows.map((t) => ({ ...t, amount: toNum(t.amount) }));
}

export async function createTransactionAction(input: unknown) {
  const userId = await requireUserId();
  const data = TransactionCreateSchema.parse(input);
  const tx = await prisma.transaction.create({
    data: {
      userId,
      type: data.type,
      amount: data.amount,
      category: data.category,
      description: data.description || null,
      date: data.date,
    },
  });
  revalidatePath("/finance");
  revalidatePath("/dashboard");
  return tx.id;
}

export async function updateTransactionAction(id: string, input: unknown) {
  const userId = await requireUserId();
  const data = TransactionUpdateSchema.parse(input);
  const result = await prisma.transaction.updateMany({
    where: { id, userId },
    data: {
      ...(data.type !== undefined && { type: data.type }),
      ...(data.amount !== undefined && { amount: data.amount }),
      ...(data.category !== undefined && { category: data.category }),
      ...(data.description !== undefined && { description: data.description || null }),
      ...(data.date !== undefined && { date: data.date }),
    },
  });
  if (result.count === 0) throw new Error("NOT_FOUND");
  revalidatePath("/finance");
  revalidatePath("/dashboard");
}

export async function deleteTransactionAction(id: string) {
  const userId = await requireUserId();
  const result = await prisma.transaction.deleteMany({ where: { id, userId } });
  if (result.count === 0) throw new Error("NOT_FOUND");
  revalidatePath("/finance");
  revalidatePath("/dashboard");
}

export async function listBudgetsAction() {
  const userId = await requireUserId();
  const rows = await prisma.budget.findMany({
    where: { userId },
    orderBy: { category: "asc" },
  });
  return rows.map((b) => ({ ...b, monthlyLimit: toNum(b.monthlyLimit) }));
}

export async function upsertBudgetAction(input: unknown) {
  const userId = await requireUserId();
  const data = BudgetCreateSchema.parse(input);
  const budget = await prisma.budget.upsert({
    where: { userId_category: { userId, category: data.category } },
    create: { userId, category: data.category, monthlyLimit: data.monthlyLimit },
    update: { monthlyLimit: data.monthlyLimit },
  });
  revalidatePath("/finance");
  return budget.id;
}

export async function deleteBudgetAction(id: string) {
  const userId = await requireUserId();
  const result = await prisma.budget.deleteMany({ where: { id, userId } });
  if (result.count === 0) throw new Error("NOT_FOUND");
  revalidatePath("/finance");
}

export async function getFinanceSummaryAction(month?: Date | string) {
  const userId = await requireUserId();
  const ref = month ? new Date(month) : new Date();
  const start = startOfMonth(ref);
  const end = endOfMonth(ref);

  const [txs, budgets] = await Promise.all([
    prisma.transaction.findMany({
      where: { userId, date: { gte: start, lte: end } },
    }),
    prisma.budget.findMany({ where: { userId } }),
  ]);

  let income = 0;
  let expense = 0;
  const byCategory: Record<string, number> = {};
  for (const t of txs) {
    const amt = toNum(t.amount);
    if (t.type === "INCOME") income += amt;
    else {
      expense += amt;
      byCategory[t.category] = (byCategory[t.category] ?? 0) + amt;
    }
  }

  const budgetProgress = budgets.map((b) => {
    const limit = toNum(b.monthlyLimit);
    const spent = byCategory[b.category] ?? 0;
    return {
      id: b.id,
      category: b.category,
      monthlyLimit: limit,
      spent,
      remaining: Math.max(0, limit - spent),
      percent: limit > 0 ? Math.min(100, Math.round((spent / limit) * 100)) : 0,
    };
  });

  return {
    month: start,
    income,
    expense,
    net: income - expense,
    byCategory,
    budgetProgress,
  };
}
