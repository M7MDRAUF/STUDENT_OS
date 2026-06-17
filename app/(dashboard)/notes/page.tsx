import Link from "next/link";
import { Plus } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { listNotesAction } from "./actions";
import { NotesClient } from "./notes-client";

export const metadata = { title: "Notes" };

export default async function NotesPage() {
  const notes = await listNotesAction();
  return (
    <div>
      <PageHeader
        title="Notes"
        description="Capture lectures, ideas, and references. AI can summarize and quiz you."
        action={
          <Button asChild>
            <Link href="/notes/new">
              <Plus className="h-4 w-4" /> New note
            </Link>
          </Button>
        }
      />
      <NotesClient
        initialNotes={notes.map((n) => ({
          id: n.id,
          title: n.title,
          contentMarkdown: n.contentMarkdown,
          tags: n.tags,
          updatedAt: n.updatedAt,
          course: n.course,
        }))}
      />
    </div>
  );
}
