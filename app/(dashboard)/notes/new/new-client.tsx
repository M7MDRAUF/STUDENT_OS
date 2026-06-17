"use client";
import * as React from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { createNoteAction } from "../actions";

export function NoteNewClient() {
  const router = useRouter();
  const [submitting, setSubmitting] = React.useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitting(true);
    const fd = new FormData(e.currentTarget);
    const payload = {
      title: fd.get("title")?.toString() ?? "",
      course: fd.get("course")?.toString() ?? "",
      contentMarkdown: fd.get("content")?.toString() ?? "",
      tags: (fd.get("tags")?.toString() ?? "")
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean),
    };
    try {
      const id = await createNoteAction(payload);
      toast.success("Note created.");
      router.push(`/notes/${id}`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not create note.");
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="max-w-3xl space-y-4">
      <div className="space-y-2">
        <Label htmlFor="title">Title</Label>
        <Input
          id="title"
          name="title"
          required
          maxLength={200}
          placeholder="e.g. Linear Algebra - Eigenvectors"
        />
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="course">Course (optional)</Label>
          <Input id="course" name="course" maxLength={80} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="tags">Tags (comma-separated)</Label>
          <Input id="tags" name="tags" placeholder="math, exam-prep" />
        </div>
      </div>
      <div className="space-y-2">
        <Label htmlFor="content">Content (Markdown)</Label>
        <Textarea
          id="content"
          name="content"
          rows={18}
          className="font-mono text-sm"
          placeholder="# Heading\n\nWrite your notes here..."
        />
      </div>
      <div className="flex justify-end">
        <Button type="submit" disabled={submitting}>
          {submitting ? "Saving..." : "Create note"}
        </Button>
      </div>
    </form>
  );
}
