"use server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { requireUserId } from "@/lib/auth";
import { TaskCreateSchema, TaskUpdateSchema, IdSchema } from "@/lib/validations";
import { parseTags, stringifyTags } from "@/lib/utils";

export async function listTasksAction(filters?: {
  status?: string;
  priority?: string;
  course?: string;
  search?: string;
}) {
  const userId = await requireUserId();
  const where: Record<string, unknown> = { userId };
  if (filters?.status && filters.status !== "ALL") where.status = filters.status;
  if (filters?.priority && filters.priority !== "ALL") where.priority = filters.priority;
  if (filters?.course) where.course = filters.course;
  if (filters?.search) where.title = { contains: filters.search }; // SQLite is case-insensitive by default for ASCII
  const rows = await prisma.task.findMany({
    where,
    orderBy: [{ status: "asc" }, { dueDate: "asc" }, { createdAt: "desc" }],
    take: 200,
  });
  return rows.map((t) => ({ ...t, tags: parseTags(t.tags) }));
}

export async function createTaskAction(input: unknown) {
  const userId = await requireUserId();
  const data = TaskCreateSchema.parse(input);
  const task = await prisma.task.create({
    data: {
      userId,
      title: data.title,
      description: data.description || null,
      status: data.status,
      priority: data.priority,
      dueDate: data.dueDate ?? null,
      estimatedMinutes: data.estimatedMinutes ?? null,
      course: data.course || null,
      tags: stringifyTags(data.tags),
      energyLevel: data.energyLevel,
      // Keep completedAt consistent so DONE-on-create tasks are counted by
      // analytics that filter on completedAt windows.
      completedAt: data.status === "DONE" ? new Date() : null,
    },
  });
  revalidatePath("/tasks");
  revalidatePath("/dashboard");
  return task.id;
}

export async function updateTaskAction(id: string, input: unknown) {
  IdSchema.parse(id);
  const userId = await requireUserId();
  const data = TaskUpdateSchema.parse(input);

  // When status changes, keep completedAt in sync: stamp now on the transition
  // to DONE, preserve an existing completion time if it was already DONE, and
  // clear it when moving away from DONE.
  let completedAtPatch: { completedAt: Date | null } | undefined;
  if (data.status !== undefined) {
    if (data.status === "DONE") {
      const existing = await prisma.task.findFirst({
        where: { id, userId },
        select: { completedAt: true },
      });
      completedAtPatch = { completedAt: existing?.completedAt ?? new Date() };
    } else {
      completedAtPatch = { completedAt: null };
    }
  }

  // Ownership check via updateMany with userId
  const result = await prisma.task.updateMany({
    where: { id, userId },
    data: {
      ...(data.title !== undefined && { title: data.title }),
      ...(data.description !== undefined && { description: data.description || null }),
      ...(data.status !== undefined && { status: data.status }),
      ...(completedAtPatch ?? {}),
      ...(data.priority !== undefined && { priority: data.priority }),
      ...(data.dueDate !== undefined && { dueDate: data.dueDate ?? null }),
      ...(data.estimatedMinutes !== undefined && {
        estimatedMinutes: data.estimatedMinutes ?? null,
      }),
      ...(data.course !== undefined && { course: data.course || null }),
      ...(data.tags !== undefined && { tags: stringifyTags(data.tags) }),
      ...(data.energyLevel !== undefined && { energyLevel: data.energyLevel }),
    },
  });
  if (result.count === 0) throw new Error("NOT_FOUND");
  revalidatePath("/tasks");
  revalidatePath("/dashboard");
}

export async function deleteTaskAction(id: string) {
  IdSchema.parse(id);
  const userId = await requireUserId();
  const result = await prisma.task.deleteMany({ where: { id, userId } });
  if (result.count === 0) throw new Error("NOT_FOUND");
  revalidatePath("/tasks");
  revalidatePath("/dashboard");
}

export async function toggleTaskCompleteAction(id: string, completed: boolean) {
  IdSchema.parse(id);
  const userId = await requireUserId();
  const result = await prisma.task.updateMany({
    where: { id, userId },
    data: completed
      ? { status: "DONE", completedAt: new Date() }
      : { status: "TODO", completedAt: null },
  });
  if (result.count === 0) throw new Error("NOT_FOUND");
  revalidatePath("/tasks");
  revalidatePath("/dashboard");
}
