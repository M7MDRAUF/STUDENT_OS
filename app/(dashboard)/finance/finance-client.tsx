"use client";
import * as React from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  Legend,
} from "recharts";
import { Plus, Trash2, Wallet } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { EmptyState } from "@/components/layout/page-header";
import { formatCurrency, cn } from "@/lib/utils";
import {
  createTransactionAction,
  deleteTransactionAction,
  upsertBudgetAction,
  deleteBudgetAction,
} from "./actions";

type Tx = {
  id: string;
  type: string;
  amount: number;
  category: string;
  description: string | null;
  date: Date;
};
type Budget = { id: string; category: string; monthlyLimit: number };
type Summary = {
  income: number;
  expense: number;
  net: number;
  byCategory: Record<string, number>;
  budgetProgress: Array<{
    id: string;
    category: string;
    monthlyLimit: number;
    spent: number;
    percent: number;
  }>;
};

export function FinanceClient({
  initialTransactions,
  initialBudgets,
  summary,
}: {
  initialTransactions: Tx[];
  initialBudgets: Budget[];
  summary: Summary;
}) {
  const router = useRouter();
  const [txOpen, setTxOpen] = React.useState(false);
  const [budgetOpen, setBudgetOpen] = React.useState(false);

  const topCategory = Object.entries(summary.byCategory).sort((a, b) => b[1] - a[1])[0];
  const chartData = Object.entries(summary.byCategory).map(([k, v]) => ({
    category: k,
    expense: v,
  }));

  async function handleDeleteTx(id: string) {
    if (!confirm("Delete this transaction?")) return;
    try {
      await deleteTransactionAction(id);
      toast.success("Deleted.");
      router.refresh();
    } catch {
      toast.error("Could not delete.");
    }
  }

  async function handleDeleteBudget(id: string) {
    if (!confirm("Delete this budget?")) return;
    try {
      await deleteBudgetAction(id);
      toast.success("Deleted.");
      router.refresh();
    } catch {
      toast.error("Could not delete.");
    }
  }

  return (
    <div className="space-y-4">
      {/* Summary cards */}
      <div className="grid gap-3 md:grid-cols-4">
        <SummaryCard label="Income" value={summary.income} tone="emerald" />
        <SummaryCard label="Expense" value={summary.expense} tone="red" />
        <SummaryCard label="Net" value={summary.net} tone={summary.net >= 0 ? "emerald" : "red"} />
        <Card>
          <CardContent className="space-y-1 p-4">
            <div className="text-xs uppercase text-muted-foreground">Top category</div>
            <div className="text-lg font-semibold">{topCategory?.[0] ?? "-"}</div>
            <div className="text-sm text-muted-foreground">
              {topCategory ? formatCurrency(topCategory[1]) : "No data"}
            </div>
          </CardContent>
        </Card>
      </div>

      {chartData.length > 0 && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Spending by category</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis dataKey="category" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="expense" fill="#ef4444" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      )}

      <Tabs defaultValue="transactions">
        <TabsList>
          <TabsTrigger value="transactions">Transactions</TabsTrigger>
          <TabsTrigger value="budgets">Budgets</TabsTrigger>
        </TabsList>

        <TabsContent value="transactions" className="space-y-3">
          <div className="flex justify-end">
            <Dialog open={txOpen} onOpenChange={setTxOpen}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="h-4 w-4" /> New transaction
                </Button>
              </DialogTrigger>
              <TransactionDialog
                onDone={() => {
                  setTxOpen(false);
                  router.refresh();
                }}
              />
            </Dialog>
          </div>

          {initialTransactions.length === 0 ? (
            <EmptyState
              icon={Wallet}
              title="No transactions"
              description="Add your first transaction to start tracking."
              action={
                <Button onClick={() => setTxOpen(true)}>
                  <Plus className="h-4 w-4" /> New transaction
                </Button>
              }
            />
          ) : (
            <Card>
              <CardContent className="p-0">
                <div className="divide-y">
                  {initialTransactions.map((t) => (
                    <div key={t.id} className="flex items-center gap-3 p-3 text-sm">
                      <Badge variant={t.type === "INCOME" ? "success" : "destructive"}>
                        {t.type}
                      </Badge>
                      <div className="min-w-0 flex-1">
                        <div className="font-medium">{t.category}</div>
                        {t.description && (
                          <div className="line-clamp-1 text-xs text-muted-foreground">
                            {t.description}
                          </div>
                        )}
                      </div>
                      <div className="text-right">
                        <div className="font-semibold">{formatCurrency(t.amount)}</div>
                        <div className="text-xs text-muted-foreground">
                          {new Date(t.date).toLocaleDateString()}
                        </div>
                      </div>
                      <Button variant="ghost" size="icon" onClick={() => handleDeleteTx(t.id)}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="budgets" className="space-y-3">
          <div className="flex justify-end">
            <Dialog open={budgetOpen} onOpenChange={setBudgetOpen}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="h-4 w-4" /> New budget
                </Button>
              </DialogTrigger>
              <BudgetDialog
                onDone={() => {
                  setBudgetOpen(false);
                  router.refresh();
                }}
              />
            </Dialog>
          </div>

          {summary.budgetProgress.length === 0 ? (
            <EmptyState
              icon={Wallet}
              title="No budgets set"
              description="Define monthly limits per category to stay on track."
              action={
                <Button onClick={() => setBudgetOpen(true)}>
                  <Plus className="h-4 w-4" /> New budget
                </Button>
              }
            />
          ) : (
            <div className="grid gap-3 md:grid-cols-2">
              {summary.budgetProgress.map((b) => {
                const isOver100 = b.percent >= 100;
                const isOver80 = b.percent >= 80;
                return (
                  <Card
                    key={b.id}
                    className={cn(
                      "transition-all duration-300",
                      isOver100
                        ? "border-red-200 dark:border-red-900 bg-red-500/5 dark:bg-red-950/10"
                        : isOver80
                        ? "border-amber-200 dark:border-amber-900 bg-amber-500/5 dark:bg-amber-950/10"
                        : ""
                    )}
                  >
                    <CardContent className="space-y-3 p-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-sm">{b.category}</span>
                          {isOver100 ? (
                            <Badge variant="destructive" className="text-[10px] py-0 px-1.5 h-5 animate-pulse font-normal">
                              Over Budget
                            </Badge>
                          ) : isOver80 ? (
                            <Badge className="bg-amber-500 hover:bg-amber-600 text-white text-[10px] py-0 px-1.5 h-5 font-normal">
                              Warning
                            </Badge>
                          ) : null}
                        </div>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-muted-foreground hover:text-foreground"
                          onClick={() => handleDeleteBudget(b.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                      <Progress
                        value={b.percent}
                        indicatorClassName={
                          isOver100 ? "bg-red-500" : isOver80 ? "bg-amber-500" : "bg-primary"
                        }
                      />
                      <div className="flex justify-between text-xs text-muted-foreground">
                        <span>
                          {formatCurrency(b.spent)} of {formatCurrency(b.monthlyLimit)}
                        </span>
                        <span
                          className={cn(
                            "font-medium",
                            isOver100 ? "text-red-500" : isOver80 ? "text-amber-500" : ""
                          )}
                        >
                          {b.percent}%
                        </span>
                      </div>
                      {isOver100 && (
                        <p className="text-[11px] text-red-500 font-medium">
                          ⚠️ Budget limit exceeded by {formatCurrency(b.spent - b.monthlyLimit)}!
                        </p>
                      )}
                      {!isOver100 && isOver80 && (
                        <p className="text-[11px] text-amber-500 font-medium">
                          ⚠️ Approaching limit: {b.percent}% of budget spent.
                        </p>
                      )}
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}

function SummaryCard({
  label,
  value,
  tone,
}: {
  label: string;
  value: number;
  tone: "emerald" | "red";
}) {
  const color =
    tone === "emerald"
      ? "text-emerald-600 dark:text-emerald-400"
      : "text-red-600 dark:text-red-400";
  return (
    <Card>
      <CardContent className="space-y-1 p-4">
        <div className="text-xs uppercase text-muted-foreground">{label}</div>
        <div className={`text-2xl font-bold ${color}`}>{formatCurrency(value)}</div>
      </CardContent>
    </Card>
  );
}

function TransactionDialog({ onDone }: { onDone: () => void }) {
  const [submitting, setSubmitting] = React.useState(false);
  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitting(true);
    const fd = new FormData(e.currentTarget);
    try {
      await createTransactionAction({
        type: fd.get("type")?.toString() ?? "EXPENSE",
        amount: Number(fd.get("amount")),
        category: fd.get("category")?.toString() ?? "",
        description: fd.get("description")?.toString() ?? "",
        date: new Date(fd.get("date")?.toString() ?? new Date().toISOString()),
      });
      toast.success("Created.");
      onDone();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed.");
    } finally {
      setSubmitting(false);
    }
  }
  return (
    <DialogContent>
      <DialogHeader>
        <DialogTitle>New transaction</DialogTitle>
        <DialogDescription>
          Add a new financial transaction to record your spending or earnings.
        </DialogDescription>
      </DialogHeader>
      <form onSubmit={onSubmit} className="space-y-3">
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-2">
            <Label htmlFor="type">Type</Label>
            <select
              id="type"
              name="type"
              defaultValue="EXPENSE"
              className="h-10 w-full rounded-md border bg-background px-2 text-sm"
            >
              <option value="EXPENSE">Expense</option>
              <option value="INCOME">Income</option>
            </select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="amount">Amount</Label>
            <Input id="amount" name="amount" type="number" step="0.01" min="0.01" required />
          </div>
        </div>
        <div className="space-y-2">
          <Label htmlFor="category">Category</Label>
          <Input
            id="category"
            name="category"
            required
            maxLength={50}
            placeholder="Groceries, Tuition..."
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="description">Description</Label>
          <Input id="description" name="description" maxLength={200} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="date">Date</Label>
          <Input
            id="date"
            name="date"
            type="date"
            required
            defaultValue={new Date().toISOString().slice(0, 10)}
          />
        </div>
        <DialogFooter>
          <Button type="submit" disabled={submitting}>
            {submitting ? "Saving..." : "Create"}
          </Button>
        </DialogFooter>
      </form>
    </DialogContent>
  );
}

function BudgetDialog({ onDone }: { onDone: () => void }) {
  const [submitting, setSubmitting] = React.useState(false);
  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitting(true);
    const fd = new FormData(e.currentTarget);
    try {
      await upsertBudgetAction({
        category: fd.get("category")?.toString() ?? "",
        monthlyLimit: Number(fd.get("monthlyLimit")),
      });
      toast.success("Budget saved.");
      onDone();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed.");
    } finally {
      setSubmitting(false);
    }
  }
  return (
    <DialogContent>
      <DialogHeader>
        <DialogTitle>New / update budget</DialogTitle>
        <DialogDescription>
          Set or adjust your spending limit for a specific category.
        </DialogDescription>
      </DialogHeader>
      <form onSubmit={onSubmit} className="space-y-3">
        <div className="space-y-2">
          <Label htmlFor="category">Category</Label>
          <Input id="category" name="category" required maxLength={50} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="monthlyLimit">Monthly limit</Label>
          <Input
            id="monthlyLimit"
            name="monthlyLimit"
            type="number"
            step="0.01"
            min="0.01"
            required
          />
        </div>
        <DialogFooter>
          <Button type="submit" disabled={submitting}>
            {submitting ? "Saving..." : "Save"}
          </Button>
        </DialogFooter>
      </form>
    </DialogContent>
  );
}
