"use client";
import * as React from "react";
import { toast } from "sonner";
import { Checkbox } from "@/components/ui/checkbox";
import { toggleHabitLogAction } from "../habits/actions";

export function HabitToggleRow({
  habit,
}: {
  habit: { id: string; name: string; completedToday: boolean };
}) {
  const [done, setDone] = React.useState(habit.completedToday);
  const [pending, startTransition] = React.useTransition();

  React.useEffect(() => {
    setDone(habit.completedToday);
  }, [habit.completedToday]);

  function handle(v: boolean) {
    setDone(v);
    startTransition(async () => {
      try {
        await toggleHabitLogAction(habit.id, new Date());
      } catch {
        setDone(!v);
        toast.error("Could not update habit.");
      }
    });
  }

  return (
    <li className="flex items-center gap-2 text-sm">
      <Checkbox
        checked={done}
        disabled={pending}
        onCheckedChange={(v) => handle(!!v)}
        aria-label={habit.name}
      />
      <span className={done ? "text-muted-foreground line-through" : ""}>{habit.name}</span>
    </li>
  );
}
