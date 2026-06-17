import Link from "next/link";
import {
  Sparkles,
  FilePlus,
  AlertCircle,
  CheckSquare,
  Flame,
  Wallet,
  NotebookPen,
} from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { formatCurrency, relativeDay } from "@/lib/utils";
import { loadDashboardAction } from "./actions";
import { HabitToggleRow } from "./habit-toggle-row";

export const metadata = { title: "Dashboard" };

export default async function DashboardPage() {
  const data = await loadDashboardAction();
  const today = new Date().toLocaleDateString(undefined, {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });

  return (
    <div>
      <PageHeader
        title={`Welcome back`}
        description={today}
        action={
          <div className="flex gap-2">
            <Button asChild variant="outline">
              <Link href="/notes/new">
                <FilePlus className="h-4 w-4" /> New note
              </Link>
            </Button>
            <Button asChild>
              <Link href="/planner">
                <Sparkles className="h-4 w-4" /> Generate plan
              </Link>
            </Button>
          </div>
        }
      />

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {/* Productivity score */}
        <Card className="lg:col-span-1">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
              <Flame className="h-4 w-4" /> Productivity (7d)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-bold tracking-tight">{data.weekProductivity}</div>
            <div className="mt-3">
              <Progress value={data.weekProductivity} />
            </div>
            <p className="mt-2 text-xs text-muted-foreground">
              Composite score from tasks, habits, and focus time.
            </p>
          </CardContent>
        </Card>

        {/* Today's tasks */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
              <CheckSquare className="h-4 w-4" /> Today&apos;s tasks
            </CardTitle>
          </CardHeader>
          <CardContent>
            {data.todaysTasks.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                Nothing scheduled. Enjoy the breathing room.
              </p>
            ) : (
              <ul className="space-y-2">
                {data.todaysTasks.slice(0, 5).map((t) => (
                  <li key={t.id} className="flex items-center justify-between gap-2 text-sm">
                    <Link href="/tasks" className="line-clamp-1 hover:underline">
                      {t.title}
                    </Link>
                    <Badge variant="outline" className="shrink-0">
                      {t.priority}
                    </Badge>
                  </li>
                ))}
              </ul>
            )}
            <div className="mt-3">
              <Link href="/tasks" className="text-xs text-primary hover:underline">
                View all tasks
              </Link>
            </div>
          </CardContent>
        </Card>

        {/* Today's habits */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
              <Flame className="h-4 w-4" /> Today&apos;s habits
            </CardTitle>
          </CardHeader>
          <CardContent>
            {data.todayHabits.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                No habits yet.{" "}
                <Link href="/habits" className="text-primary hover:underline">
                  Create one
                </Link>
                .
              </p>
            ) : (
              <ul className="space-y-1.5">
                {data.todayHabits.map((h) => (
                  <HabitToggleRow key={h.id} habit={h} />
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        {/* Overdue */}
        {data.overdueTasks.length > 0 && (
          <Card className="border-destructive/40 lg:col-span-1">
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center gap-2 text-sm font-medium text-destructive">
                <AlertCircle className="h-4 w-4" /> Overdue
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2">
                {data.overdueTasks.slice(0, 5).map((t) => (
                  <li key={t.id} className="flex items-center justify-between gap-2 text-sm">
                    <Link href="/tasks" className="line-clamp-1 hover:underline">
                      {t.title}
                    </Link>
                    <span className="shrink-0 text-xs text-muted-foreground">
                      {relativeDay(t.dueDate)}
                    </span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        )}

        {/* Recent notes */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
              <NotebookPen className="h-4 w-4" /> Recent notes
            </CardTitle>
          </CardHeader>
          <CardContent>
            {data.recentNotes.length === 0 ? (
              <p className="text-sm text-muted-foreground">No notes yet.</p>
            ) : (
              <ul className="space-y-2">
                {data.recentNotes.slice(0, 3).map((n) => (
                  <li key={n.id} className="text-sm">
                    <Link
                      href={`/notes/${n.id}`}
                      className="line-clamp-1 font-medium hover:underline"
                    >
                      {n.title}
                    </Link>
                    <div className="text-xs text-muted-foreground">{relativeDay(n.updatedAt)}</div>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        {/* Month spend */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
              <Wallet className="h-4 w-4" /> This month
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-1 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Income</span>
              <span className="font-medium text-emerald-600 dark:text-emerald-400">
                {formatCurrency(data.monthSpend.income)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Expense</span>
              <span className="font-medium text-red-600 dark:text-red-400">
                {formatCurrency(data.monthSpend.expense)}
              </span>
            </div>
            <div className="flex justify-between border-t pt-1">
              <span className="font-medium">Net</span>
              <span className="font-semibold">{formatCurrency(data.monthSpend.net)}</span>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
