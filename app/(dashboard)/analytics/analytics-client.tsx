"use client";
import * as React from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  Legend,
} from "recharts";
import {
  Flame,
  CheckSquare,
  Repeat,
  Wallet,
  BookOpen,
  Layers,
  Brain,
  TrendingUp,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/layout/page-header";
import { formatCurrency } from "@/lib/utils";
import type { AnalyticsData } from "./actions";

const CATEGORY_COLORS = [
  "#6366f1",
  "#8b5cf6",
  "#ec4899",
  "#f43f5e",
  "#f97316",
  "#eab308",
  "#22c55e",
  "#14b8a6",
  "#3b82f6",
  "#a855f7",
];

function StatCard({
  label,
  value,
  sub,
  icon: Icon,
  tone = "default",
}: {
  label: string;
  value: string | number;
  sub?: string;
  icon: React.ElementType;
  tone?: "default" | "green" | "red" | "violet";
}) {
  const toneClass = {
    default: "text-primary",
    green: "text-emerald-500",
    red: "text-red-500",
    violet: "text-violet-500",
  }[tone];

  return (
    <Card>
      <CardContent className="p-4">
        <div className="flex items-center gap-2 text-xs uppercase text-muted-foreground">
          <Icon className={`h-4 w-4 ${toneClass}`} />
          {label}
        </div>
        <div className={`mt-2 text-3xl font-bold tracking-tight ${toneClass}`}>{value}</div>
        {sub && <p className="mt-1 text-xs text-muted-foreground">{sub}</p>}
      </CardContent>
    </Card>
  );
}

export function AnalyticsClient({ data }: { data: AnalyticsData }) {
  const hasHabits = data.habits.length > 0;
  const hasFinance = data.byCategory.length > 0 || data.monthExpense > 0 || data.monthIncome > 0;
  const hasTasks = data.tasksByDay.some((d) => d.completed > 0 || d.created > 0);

  return (
    <div className="space-y-6">
      {/* ── Productivity scores ─────────────────────────────── */}
      <section>
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-muted-foreground">
          Productivity
        </h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            label="Score (7 days)"
            value={data.productivity7d}
            sub="Composite: tasks, habits, focus, on-time rate"
            icon={Flame}
            tone="violet"
          />
          <StatCard
            label="Score (30 days)"
            value={data.productivity30d}
            sub="Longer-term performance trend"
            icon={TrendingUp}
            tone="violet"
          />
          <StatCard
            label="Tasks completed (7d)"
            value={data.tasksCompleted7d}
            sub={`Completion rate: ${data.taskCompletionRate7d}%`}
            icon={CheckSquare}
            tone={data.taskCompletionRate7d >= 70 ? "green" : "default"}
          />
          <StatCard
            label="Avg task duration"
            value={data.avgTaskDurationMin !== null ? `${data.avgTaskDurationMin} min` : "—"}
            sub="Estimated minutes per completed task (30d)"
            icon={CheckSquare}
          />
        </div>

        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <Card>
            <CardContent className="p-4">
              <div className="mb-1 flex items-center justify-between text-sm">
                <span className="font-medium">7-day score</span>
                <span className="text-muted-foreground">{data.productivity7d} / 100</span>
              </div>
              <Progress value={data.productivity7d} />
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="mb-1 flex items-center justify-between text-sm">
                <span className="font-medium">Task completion rate (7d)</span>
                <span className="text-muted-foreground">{data.taskCompletionRate7d}%</span>
              </div>
              <Progress value={data.taskCompletionRate7d} />
            </CardContent>
          </Card>
        </div>
      </section>

      {/* ── Tasks by day ─────────────────────────────────────── */}
      <section>
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-muted-foreground">
          Tasks (last 7 days)
        </h2>
        {hasTasks ? (
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base">Created vs Completed per day</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-56">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.tasksByDay} barGap={4}>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                    <XAxis dataKey="day" tick={{ fontSize: 11 }} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="created" name="Created" fill="#6366f1" radius={[4, 4, 0, 0]} />
                    <Bar
                      dataKey="completed"
                      name="Completed"
                      fill="#22c55e"
                      radius={[4, 4, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        ) : (
          <EmptyState
            icon={CheckSquare}
            title="No task data yet"
            description="Create and complete tasks to see your daily progress chart."
          />
        )}
      </section>

      {/* ── Habits ───────────────────────────────────────────── */}
      <section>
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-muted-foreground">
          Habits (last 30 days)
        </h2>
        {hasHabits ? (
          <div className="space-y-3">
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              <StatCard
                label="Overall habit rate (30d)"
                value={`${data.overallHabitRate30d}%`}
                sub="Average across all habits"
                icon={Repeat}
                tone={data.overallHabitRate30d >= 70 ? "green" : "default"}
              />
            </div>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {data.habits.map((h) => (
                <Card key={h.id}>
                  <CardContent className="p-4">
                    <div className="mb-2 flex items-center justify-between">
                      <span className="mr-2 truncate text-sm font-medium">{h.name}</span>
                      <Badge variant="outline" className="shrink-0">
                        🔥 {h.streak}d
                      </Badge>
                    </div>
                    <div className="mb-1 flex justify-between text-xs text-muted-foreground">
                      <span>30-day rate</span>
                      <span>{h.rate30d}%</span>
                    </div>
                    <Progress value={h.rate30d} />
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        ) : (
          <EmptyState
            icon={Repeat}
            title="No habits tracked"
            description="Add habits to track consistency and streaks."
          />
        )}
      </section>

      {/* ── Finance ──────────────────────────────────────────── */}
      <section>
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-muted-foreground">
          Finance (this month)
        </h2>
        {hasFinance ? (
          <div className="space-y-3">
            <div className="grid gap-3 sm:grid-cols-3">
              <StatCard
                label="Income"
                value={formatCurrency(data.monthIncome)}
                icon={Wallet}
                tone="green"
              />
              <StatCard
                label="Expenses"
                value={formatCurrency(data.monthExpense)}
                icon={Wallet}
                tone="red"
              />
              <StatCard
                label="Net"
                value={formatCurrency(data.monthNet)}
                icon={Wallet}
                tone={data.monthNet >= 0 ? "green" : "red"}
              />
            </div>
            {data.byCategory.length > 0 && (
              <div className="grid gap-4 lg:grid-cols-2">
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-base">Expenses by category</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="h-56">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={data.byCategory} layout="vertical">
                          <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                          <XAxis type="number" tick={{ fontSize: 11 }} />
                          <YAxis
                            dataKey="category"
                            type="category"
                            tick={{ fontSize: 11 }}
                            width={90}
                          />
                          <Tooltip formatter={(v: number) => formatCurrency(v)} />
                          <Bar dataKey="expense" radius={[0, 4, 4, 0]}>
                            {data.byCategory.map((_, i) => (
                              <Cell key={i} fill={CATEGORY_COLORS[i % CATEGORY_COLORS.length]} />
                            ))}
                          </Bar>
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-base">Spending distribution</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="h-56">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={data.byCategory}
                            dataKey="expense"
                            nameKey="category"
                            cx="50%"
                            cy="50%"
                            outerRadius={80}
                            label={({ category, percent }) =>
                              `${category} ${(percent * 100).toFixed(0)}%`
                            }
                            labelLine={false}
                          >
                            {data.byCategory.map((_, i) => (
                              <Cell key={i} fill={CATEGORY_COLORS[i % CATEGORY_COLORS.length]} />
                            ))}
                          </Pie>
                          <Tooltip formatter={(v: number) => formatCurrency(v)} />
                        </PieChart>
                      </ResponsiveContainer>
                    </div>
                  </CardContent>
                </Card>
              </div>
            )}
          </div>
        ) : (
          <EmptyState
            icon={Wallet}
            title="No finance data"
            description="Add transactions to see your monthly spending analysis."
          />
        )}
      </section>

      {/* ── Study activity ───────────────────────────────────── */}
      <section>
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-muted-foreground">
          Study activity
        </h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            label="Total notes"
            value={data.totalNotes}
            sub={`${data.notesThisMonth} created this month`}
            icon={BookOpen}
          />
          <StatCard
            label="Total flashcards"
            value={data.totalFlashcards}
            sub={`${data.flashcardsReviewedThisWeek} reviewed this week`}
            icon={Layers}
            tone={data.flashcardsReviewedThisWeek > 0 ? "green" : "default"}
          />
          <StatCard
            label="Quizzes this month"
            value={data.quizzesThisMonth}
            sub="Completed quiz attempts"
            icon={Brain}
            tone={data.quizzesThisMonth > 0 ? "green" : "default"}
          />
        </div>
      </section>
    </div>
  );
}
