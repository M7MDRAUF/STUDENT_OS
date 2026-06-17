"use client";
import * as React from "react";
import Link from "next/link";
import { Search, NotebookPen, Plus } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/layout/page-header";
import { relativeDay } from "@/lib/utils";

type Note = {
  id: string;
  title: string;
  contentMarkdown: string;
  tags: string[];
  updatedAt: Date;
  course: string | null;
};

export function NotesClient({ initialNotes }: { initialNotes: Note[] }) {
  const [search, setSearch] = React.useState("");
  const filtered = initialNotes.filter((n) => {
    if (!search) return true;
    const q = search.toLowerCase();
    return n.title.toLowerCase().includes(q) || n.tags.some((t) => t.toLowerCase().includes(q));
  });

  return (
    <div className="space-y-4">
      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Search by title or tag..."
          className="pl-9"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={NotebookPen}
          title={initialNotes.length === 0 ? "No notes yet" : "No matches"}
          description={
            initialNotes.length === 0
              ? "Capture your first study note to get started."
              : "Try a different search term."
          }
          action={
            <Button asChild>
              <Link href="/notes/new">
                <Plus className="h-4 w-4" /> New note
              </Link>
            </Button>
          }
        />
      ) : (
        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((n) => {
            const excerpt = n.contentMarkdown
              .replace(/[#*`>\-]/g, "")
              .slice(0, 150)
              .trim();
            return (
              <Link key={n.id} href={`/notes/${n.id}`}>
                <Card className="h-full transition hover:border-primary/50 hover:shadow-md">
                  <CardContent className="space-y-2 p-4">
                    <h3 className="line-clamp-1 font-semibold">{n.title}</h3>
                    <p className="line-clamp-3 text-sm text-muted-foreground">
                      {excerpt || "Empty note"}
                    </p>
                    <div className="flex flex-wrap items-center gap-1 pt-1">
                      {n.tags.slice(0, 3).map((t) => (
                        <Badge key={t} variant="secondary" className="text-[10px]">
                          {t}
                        </Badge>
                      ))}
                    </div>
                    <div className="text-xs text-muted-foreground">{relativeDay(n.updatedAt)}</div>
                  </CardContent>
                </Card>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
