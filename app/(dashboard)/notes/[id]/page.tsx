import { notFound } from "next/navigation";
import { PageHeader } from "@/components/layout/page-header";
import { getNoteAction } from "../actions";
import { NoteEditorClient } from "./note-editor-client";

export const metadata = { title: "Note" };

export default async function NotePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  try {
    const note = await getNoteAction(id);
    return (
      <div>
        <PageHeader title={note.title} description={note.course ?? "Note"} />
        <NoteEditorClient
          note={{
            id: note.id,
            title: note.title,
            contentMarkdown: note.contentMarkdown,
            tags: note.tags,
            course: note.course,
            summary: note.summary,
          }}
        />
      </div>
    );
  } catch {
    notFound();
  }
}
