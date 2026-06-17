"use client";
import * as React from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { CheckSquare, Plus, Trash2, Pencil, Search, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { EmptyState } from "@/components/layout/page-header";
import { cn, isOverdue, relativeDay } from "@/lib/utils";
import {
  createTaskAction,
  deleteTaskAction,
  toggleTaskCompleteAction,
  updateTaskAction,
} from "./actions";

type Task = {
  id: string;
  title: string;
  description: string | null;
  status: string;
  priority: string;
  dueDate: Date | null;
  estimatedMinutes: number | null;
  course: string | null;
  tags: string[];
  energyLevel: string;
};

const PRIORITY_VARIANT: Record<string, "default" | "secondary" | "warning" | "destructive"> = {
  LOW: "secondary",
  MEDIUM: "default",
  HIGH: "warning",
  URGENT: "destructive",
};

export function TasksClient({ initialTasks }: { initialTasks: Task[] }) {
  const router = useRouter();
  const [tasks, setTasks] = React.useState<Task[]>(initialTasks);
  const [search, setSearch] = React.useState("");

  React.useEffect(() => {
    setTasks(initialTasks);
  }, [initialTasks]);
  const [statusFilter, setStatusFilter] = React.useState("ALL");
  const [priorityFilter, setPriorityFilter] = React.useState("ALL");
  const [editing, setEditing] = React.useState<Task | null>(null);
  const [dialogOpen, setDialogOpen] = React.useState(false);

  const filtered = tasks.filter((t) => {
    if (statusFilter !== "ALL" && t.status !== statusFilter) return false;
    if (priorityFilter !== "ALL" && t.priority !== priorityFilter) return false;
    if (search && !t.title.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  function refresh() {
    router.refresh();
  }

  async function handleToggle(t: Task, checked: boolean) {
    setTasks((prev) =>
      prev.map((x) => (x.id === t.id ? { ...x, status: checked ? "DONE" : "TODO" } : x)),
    );
    try {
      await toggleTaskCompleteAction(t.id, checked);
    } catch {
      toast.error("Could not update task.");
      refresh();
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Delete this task?")) return;
    try {
      await deleteTaskAction(id);
      setTasks((prev) => prev.filter((t) => t.id !== id));
      toast.success("Task deleted.");
    } catch {
      toast.error("Could not delete task.");
    }
  }

  return (
    <div className="space-y-4">
      {/* Filters */}
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative min-w-[200px] flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search tasks..."
            className="pl-9"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-[140px]">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">All statuses</SelectItem>
            <SelectItem value="TODO">To do</SelectItem>
            <SelectItem value="IN_PROGRESS">In progress</SelectItem>
            <SelectItem value="DONE">Done</SelectItem>
            <SelectItem value="ARCHIVED">Archived</SelectItem>
          </SelectContent>
        </Select>
        <Select value={priorityFilter} onValueChange={setPriorityFilter}>
          <SelectTrigger className="w-[140px]">
            <SelectValue placeholder="Priority" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">All priorities</SelectItem>
            <SelectItem value="LOW">Low</SelectItem>
            <SelectItem value="MEDIUM">Medium</SelectItem>
            <SelectItem value="HIGH">High</SelectItem>
            <SelectItem value="URGENT">Urgent</SelectItem>
          </SelectContent>
        </Select>
        <Dialog
          open={dialogOpen}
          onOpenChange={(o) => {
            setDialogOpen(o);
            if (!o) setEditing(null);
          }}
        >
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4" /> New task
            </Button>
          </DialogTrigger>
          <TaskFormDialog
            initial={editing}
            onDone={(updated) => {
              setDialogOpen(false);
              setEditing(null);
              if (updated) refresh();
            }}
          />
        </Dialog>
      </div>

      {/* List */}
      {filtered.length === 0 ? (
        <EmptyState
          icon={CheckSquare}
          title="No tasks yet"
          description="Create your first task and let AI build your daily plan."
          action={
            <Button onClick={() => setDialogOpen(true)}>
              <Plus className="h-4 w-4" /> Create task
            </Button>
          }
        />
      ) : (
        <div className="space-y-2">
          {filtered.map((t) => {
            const overdue = t.status !== "DONE" && isOverdue(t.dueDate);
            return (
              <Card key={t.id} className={cn(overdue && "border-destructive/50")}>
                <CardContent className="flex items-start gap-3 p-4">
                  <Checkbox
                    checked={t.status === "DONE"}
                    onCheckedChange={(v) => handleToggle(t, !!v)}
                    aria-label="Toggle complete"
                    className="mt-0.5"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={cn(
                          "font-medium",
                          t.status === "DONE" && "text-muted-foreground line-through",
                        )}
                      >
                        {t.title}
                      </span>
                      <Badge variant={PRIORITY_VARIANT[t.priority] ?? "default"}>
                        {t.priority}
                      </Badge>
                      {t.course && <Badge variant="outline">{t.course}</Badge>}
                      {overdue && (
                        <Badge variant="destructive" className="gap-1">
                          <AlertCircle className="h-3 w-3" /> Overdue
                        </Badge>
                      )}
                    </div>
                    {t.description && (
                      <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">
                        {t.description}
                      </p>
                    )}
                    <div className="mt-1 flex flex-wrap gap-3 text-xs text-muted-foreground">
                      {t.dueDate && <span>Due {relativeDay(t.dueDate)}</span>}
                      {t.estimatedMinutes != null && <span>~{t.estimatedMinutes} min</span>}
                    </div>
                  </div>
                  <div className="flex gap-1">
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label="Edit"
                      onClick={() => {
                        setEditing(t);
                        setDialogOpen(true);
                      }}
                    >
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label="Delete"
                      onClick={() => handleDelete(t.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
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

function TaskFormDialog({
  initial,
  onDone,
}: {
  initial: Task | null;
  onDone: (changed: boolean) => void;
}) {
  const [submitting, setSubmitting] = React.useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitting(true);
    const fd = new FormData(e.currentTarget);
    const dueDateStr = fd.get("dueDate")?.toString();
    const estStr = fd.get("estimatedMinutes")?.toString();
    const payload = {
      title: fd.get("title")?.toString() ?? "",
      description: fd.get("description")?.toString() ?? "",
      status: fd.get("status")?.toString() ?? "TODO",
      priority: fd.get("priority")?.toString() ?? "MEDIUM",
      energyLevel: fd.get("energyLevel")?.toString() ?? "MEDIUM",
      course: fd.get("course")?.toString() ?? "",
      dueDate: dueDateStr ? new Date(dueDateStr) : null,
      estimatedMinutes: estStr ? Number(estStr) : null,
      tags: (fd.get("tags")?.toString() ?? "")
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean),
    };
    try {
      if (initial) {
        await updateTaskAction(initial.id, payload);
        toast.success("Task updated.");
      } else {
        await createTaskAction(payload);
        toast.success("Task created.");
      }
      onDone(true);
    } catch (err) {
      const m = err instanceof Error ? err.message : "Failed to save task.";
      toast.error(m);
    } finally {
      setSubmitting(false);
    }
  }

  const due = initial?.dueDate ? new Date(initial.dueDate).toISOString().slice(0, 10) : "";

  return (
    <DialogContent>
      <DialogHeader>
        <DialogTitle>{initial ? "Edit task" : "New task"}</DialogTitle>
        <DialogDescription>
          {initial ? "Update task details." : "Create a new task with priority and due date."}
        </DialogDescription>
      </DialogHeader>
      <form onSubmit={onSubmit} className="space-y-3">
        <div className="space-y-2">
          <Label htmlFor="title">Title</Label>
          <Input
            id="title"
            name="title"
            defaultValue={initial?.title ?? ""}
            required
            maxLength={120}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="description">Description</Label>
          <Textarea
            id="description"
            name="description"
            defaultValue={initial?.description ?? ""}
            rows={3}
          />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-2">
            <Label htmlFor="priority">Priority</Label>
            <select
              id="priority"
              name="priority"
              defaultValue={initial?.priority ?? "MEDIUM"}
              className="h-10 w-full rounded-md border bg-background px-2 text-sm"
            >
              {["LOW", "MEDIUM", "HIGH", "URGENT"].map((p) => (
                <option key={p}>{p}</option>
              ))}
            </select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="status">Status</Label>
            <select
              id="status"
              name="status"
              defaultValue={initial?.status ?? "TODO"}
              className="h-10 w-full rounded-md border bg-background px-2 text-sm"
            >
              {["TODO", "IN_PROGRESS", "DONE", "ARCHIVED"].map((p) => (
                <option key={p}>{p}</option>
              ))}
            </select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="dueDate">Due date</Label>
            <Input id="dueDate" name="dueDate" type="date" defaultValue={due} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="estimatedMinutes">Est. minutes</Label>
            <Input
              id="estimatedMinutes"
              name="estimatedMinutes"
              type="number"
              min={1}
              max={1440}
              defaultValue={initial?.estimatedMinutes ?? ""}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="course">Course</Label>
            <Input id="course" name="course" defaultValue={initial?.course ?? ""} maxLength={80} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="energyLevel">Energy</Label>
            <select
              id="energyLevel"
              name="energyLevel"
              defaultValue={initial?.energyLevel ?? "MEDIUM"}
              className="h-10 w-full rounded-md border bg-background px-2 text-sm"
            >
              {["LOW", "MEDIUM", "HIGH"].map((p) => (
                <option key={p}>{p}</option>
              ))}
            </select>
          </div>
        </div>
        <div className="space-y-2">
          <Label htmlFor="tags">Tags (comma-separated)</Label>
          <Input id="tags" name="tags" defaultValue={initial?.tags.join(", ") ?? ""} />
        </div>
        <DialogFooter>
          <Button type="submit" disabled={submitting}>
            {submitting ? "Saving..." : initial ? "Save changes" : "Create task"}
          </Button>
        </DialogFooter>
      </form>
    </DialogContent>
  );
}
