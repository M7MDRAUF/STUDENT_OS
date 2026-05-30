import { PageHeader } from "@/components/layout/page-header";
import { listHabitsAction } from "./actions";
import { HabitsClient } from "./habits-client";

export const metadata = { title: "Habits" };

export default async function HabitsPage() {
  const habits = await listHabitsAction();
  return (
    <div>
      <PageHeader title="Habits" description="Build consistency. Tap any day to log it." />
      <HabitsClient
        initialHabits={habits.map((h) => ({
          id: h.id,
          name: h.name,
          description: h.description,
          frequency: h.frequency,
          targetCount: h.targetCount,
          color: h.color,
          logs: h.logs.map((l) => ({ date: l.date, completed: l.completed })),
        }))}
      />
    </div>
  );
}
