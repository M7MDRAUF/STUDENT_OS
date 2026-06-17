import { PageHeader } from "@/components/layout/page-header";
import { NoteNewClient } from "./new-client";

export const metadata = { title: "New note" };

export default function NewNotePage() {
  return (
    <div>
      <PageHeader
        title="New note"
        description="Capture content in Markdown. AI can summarize it later."
      />
      <NoteNewClient />
    </div>
  );
}
