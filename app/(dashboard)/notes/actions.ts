"use server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { requireUserId } from "@/lib/auth";
import { NoteCreateSchema, NoteUpdateSchema, IdSchema } from "@/lib/validations";
import { parseTags, stringifyTags } from "@/lib/utils";

export async function listNotesAction(filters?: {
  search?: string;
  tag?: string;
  course?: string;
}) {
  const userId = await requireUserId();
  const where: Record<string, unknown> = { userId };
  if (filters?.search) where.title = { contains: filters.search };
  if (filters?.course) where.course = filters.course;
  const rows = await prisma.studyNote.findMany({
    where,
    orderBy: [{ updatedAt: "desc" }],
    take: 200,
  });
  let mapped = rows.map((n) => ({ ...n, tags: parseTags(n.tags) }));
  if (filters?.tag) {
    const t = filters.tag.toLowerCase();
    mapped = mapped.filter((n) => n.tags.some((x) => x.toLowerCase() === t));
  }
  return mapped;
}

export async function getNoteAction(id: string) {
  IdSchema.parse(id);
  const userId = await requireUserId();
  const note = await prisma.studyNote.findFirst({ where: { id, userId } });
  if (!note) throw new Error("NOT_FOUND");
  return { ...note, tags: parseTags(note.tags) };
}

export async function createNoteAction(input: unknown) {
  const userId = await requireUserId();
  const data = NoteCreateSchema.parse(input);
  const note = await prisma.studyNote.create({
    data: {
      userId,
      title: data.title,
      course: data.course || null,
      contentMarkdown: data.contentMarkdown ?? "",
      tags: stringifyTags(data.tags),
    },
  });
  revalidatePath("/notes");
  revalidatePath("/dashboard");
  return note.id;
}

export async function updateNoteAction(id: string, input: unknown) {
  IdSchema.parse(id);
  const userId = await requireUserId();
  const data = NoteUpdateSchema.parse(input);
  const result = await prisma.studyNote.updateMany({
    where: { id, userId },
    data: {
      ...(data.title !== undefined && { title: data.title }),
      ...(data.course !== undefined && { course: data.course || null }),
      ...(data.contentMarkdown !== undefined && { contentMarkdown: data.contentMarkdown }),
      ...(data.tags !== undefined && { tags: stringifyTags(data.tags) }),
    },
  });
  if (result.count === 0) throw new Error("NOT_FOUND");
  revalidatePath("/notes");
  revalidatePath(`/notes/${id}`);
}

export async function deleteNoteAction(id: string) {
  IdSchema.parse(id);
  const userId = await requireUserId();
  const result = await prisma.studyNote.deleteMany({ where: { id, userId } });
  if (result.count === 0) throw new Error("NOT_FOUND");
  revalidatePath("/notes");
  revalidatePath("/dashboard");
}
