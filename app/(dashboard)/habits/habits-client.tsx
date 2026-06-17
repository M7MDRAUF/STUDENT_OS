"use client";
import * as React from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Flame, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
import { cn, startOfDay } from "@/lib/utils";
import { createHabitAction, deleteHabitAction, toggleHabitLogAction } from "./actions";

type HabitLog = { date: Date; completed: boolean; count?: number };
type Habit = {
  id: string;
  name: string;
  description: string | null;
  frequency: string;
  targetCount: number;
  color: string | null;
  logs: HabitLog[];
};

function build14Days() {
  const days: Date[] = [];
  const today = startOfDay(new Date());
  for (let i = 13; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    days.push(d);
  }
  return days;
}

function computeStreak(logs: HabitLog[]): number {
  const set = new Set(logs.filter((l) => l.completed).map((l) => startOfDay(l.date).getTime()));
  let streak = 0;
  const cursor = startOfDay(new Date());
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

export function HabitsClient({ initialHabits }: { initialHabits: Habit[] }) {
  const router = useRouter();
  const [habits, setHabits] = React.useState(initialHabits);
  const [open, setOpen] = React.useState(false);
  const days = React.useMemo(build14Days, []);

  React.useEffect(() => setHabits(initialHabits), [initialHabits]);

  async function handleToggle(habit: Habit, day: Date) {
    const dayMs = startOfDay(day).getTime();
    setHabits((prev) =>
      prev.map((h) => {
        if (h.id !== habit.id) return h;
        const existing = h.logs.find((l) => startOfDay(l.date).getTime() === dayMs);
        const logs = existing
          ? h.logs.map((l) => (l === existing ? { ...l, completed: !l.completed } : l))
          : [...h.logs, { date: day, completed: true }];
        return { ...h, logs };
      }),
    );
    try {
      await toggleHabitLogAction(habit.id, day);
    } catch {
      toast.error("Could not update.");
      router.refresh();
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Delete this habit and all its history?")) return;
    try {
      await deleteHabitAction(id);
      setHabits((prev) => prev.filter((h) => h.id !== id));
      toast.success("Habit deleted.");
    } catch {
      toast.error("Could not delete.");
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4" /> New habit
            </Button>
          </DialogTrigger>
          <NewHabitDialog
            onDone={() => {
              setOpen(false);
              router.refresh();
            }}
          />
        </Dialog>
      </div>

      {habits.length === 0 ? (
        <EmptyState
          icon={Flame}
          title="No habits yet"
          description="Start with one small daily habit. Consistency compounds."
          action={
            <Button onClick={() => setOpen(true)}>
              <Plus className="h-4 w-4" /> New habit
            </Button>
          }
        />
      ) : (
        <div className="space-y-3">
          {habits.map((h) => {
            const streak = computeStreak(h.logs);
            const logMap = new Map(h.logs.map((l) => [startOfDay(l.date).getTime(), l.completed]));
            const doneCount14d = h.logs
              .filter((l) => l.completed)
              .reduce((sum, l) => sum + (l.count || 1), 0);
            const completion = Math.round((doneCount14d / (14 * (h.targetCount || 1))) * 100);
            return (
              <Card key={h.id}>
                <CardContent className="p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-medium">{h.name}</span>
                        <Badge variant="violet" className="gap-1">
                          <Flame className="h-3 w-3" /> {streak}d streak
                        </Badge>
                        <Badge variant="outline">{h.frequency}</Badge>
                      </div>
                      {h.description && (
                        <p className="text-sm text-muted-foreground">{h.description}</p>
                      )}
                    </div>
                    <div className="flex items-center gap-3 text-xs text-muted-foreground">
                      <span>{completion}% of 14d</span>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleDelete(h.id)}
                        aria-label="Delete"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-1">
                    {days.map((d) => {
                      const done = logMap.get(d.getTime()) === true;
                      return (
                        <button
                          key={d.getTime()}
                          onClick={() => handleToggle(h, d)}
                          title={d.toLocaleDateString()}
                          aria-label={`${d.toLocaleDateString()} ${done ? "done" : "not done"}`}
                          className={cn(
                            "h-7 w-7 rounded-md border transition",
                            done
                              ? "border-emerald-600/40 bg-emerald-500/80 hover:bg-emerald-500"
                              : "bg-muted hover:bg-muted-foreground/20",
                          )}
                        />
                      );
                    })}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}

function NewHabitDialog({ onDone }: { onDone: () => void }) {
  const [submitting, setSubmitting] = React.useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitting(true);
    const fd = new FormData(e.currentTarget);
    try {
      await createHabitAction({
        name: fd.get("name")?.toString() ?? "",
        description: fd.get("description")?.toString() ?? "",
        frequency: "DAILY",
        targetCount: Number(fd.get("targetCount") ?? 1),
        color: fd.get("color")?.toString() ?? "",
      });
      toast.success("Habit created.");
      onDone();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not create habit.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <DialogContent>
      <DialogHeader>
        <DialogTitle>New habit</DialogTitle>
        <DialogDescription>Create a new habit to track your daily goals.</DialogDescription>
      </DialogHeader>
      <form onSubmit={onSubmit} className="space-y-3">
        <div className="space-y-2">
          <Label htmlFor="name">Name</Label>
          <Input id="name" name="name" required maxLength={80} placeholder="e.g. Read 20 minutes" />
        </div>
        <div className="space-y-2">
          <Label htmlFor="description">Description (optional)</Label>
          <Input id="description" name="description" maxLength={500} />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-2">
            <Label htmlFor="targetCount">Target / day</Label>
            <Input
              id="targetCount"
              name="targetCount"
              type="number"
              min={1}
              max={7}
              defaultValue={1}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="color">Color</Label>
            <Input id="color" name="color" placeholder="#10b981" />
          </div>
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
