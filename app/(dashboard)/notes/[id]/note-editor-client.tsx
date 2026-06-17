"use client";
import * as React from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { toast } from "sonner";
import { marked } from "marked";
import DOMPurify from "isomorphic-dompurify";
import { Sparkles, Layers, HelpCircle, Trash2, Save, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { updateNoteAction, deleteNoteAction } from "../actions";
import {
  summarizeNoteAction,
  generateFlashcardsFromNoteAction,
  generateQuizFromNoteAction,
} from "../ai-actions";

type Note = {
  id: string;
  title: string;
  contentMarkdown: string;
  tags: string[];
  course: string | null;
  summary: string | null;
};

type Summary = {
  summary: string;
  keyConcepts: string[];
  importantDetails: string[];
  possibleExamTopics: string[];
};

function parseSummary(raw: string | null): Summary | null {
  if (!raw) return null;
  try {
    return JSON.parse(raw) as Summary;
  } catch {
    return null;
  }
}

export function NoteEditorClient({ note }: { note: Note }) {
  const router = useRouter();
  const [title, setTitle] = React.useState(note.title);
  const [course, setCourse] = React.useState(note.course ?? "");
  const [tagsStr, setTagsStr] = React.useState(note.tags.join(", "));
  const [content, setContent] = React.useState(note.contentMarkdown);
  const [saving, setSaving] = React.useState(false);
  const [summary, setSummary] = React.useState<Summary | null>(parseSummary(note.summary));
  const [aiLoading, setAiLoading] = React.useState<null | "summary" | "flashcards" | "quiz">(null);
  const [lastQuizId, setLastQuizId] = React.useState<string | null>(null);
  const [lastFlashcardCount, setLastFlashcardCount] = React.useState<number | null>(null);

  const preview = React.useMemo(
    () => DOMPurify.sanitize(marked.parse(content || "", { async: false }) as string),
    [content],
  );

  async function handleSave(): Promise<boolean> {
    setSaving(true);
    try {
      await updateNoteAction(note.id, {
        title,
        course,
        contentMarkdown: content,
        tags: tagsStr
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean),
      });
      toast.success("Saved.");
      return true;
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not save.");
      return false;
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!confirm("Delete this note? This also deletes its flashcards and quizzes.")) return;
    try {
      await deleteNoteAction(note.id);
      toast.success("Note deleted.");
      router.push("/notes");
    } catch {
      toast.error("Could not delete.");
    }
  }

  async function handleSummarize() {
    setAiLoading("summary");
    try {
      const saved = await handleSave();
      if (!saved) return;
      const res = await summarizeNoteAction(note.id);
      if (res.ok) {
        setSummary(res.data.summary);
        toast.success("Summary generated.");
      } else {
        toast.error(friendlyAiError(res.error));
      }
    } finally {
      setAiLoading(null);
    }
  }

  async function handleFlashcards() {
    setAiLoading("flashcards");
    try {
      const saved = await handleSave();
      if (!saved) return;
      const res = await generateFlashcardsFromNoteAction(note.id, 10);
      if (res.ok) {
        setLastFlashcardCount(res.data.created);
        toast.success(`Created ${res.data.created} flashcards.`);
      } else {
        toast.error(friendlyAiError(res.error));
      }
    } finally {
      setAiLoading(null);
    }
  }

  async function handleQuiz() {
    setAiLoading("quiz");
    try {
      const saved = await handleSave();
      if (!saved) return;
      const res = await generateQuizFromNoteAction(note.id, { numQuestions: 5 });
      if (res.ok) {
        setLastQuizId(res.data.quizId);
        toast.success("Quiz created.");
      } else {
        toast.error(friendlyAiError(res.error));
      }
    } finally {
      setAiLoading(null);
    }
  }

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-2">
        <Button variant="outline" onClick={handleSummarize} disabled={aiLoading !== null}>
          {aiLoading === "summary" ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Sparkles className="h-4 w-4" />
          )}
          Summarize
        </Button>
        <Button variant="outline" onClick={handleFlashcards} disabled={aiLoading !== null}>
          {aiLoading === "flashcards" ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Layers className="h-4 w-4" />
          )}
          Flashcards
        </Button>
        <Button variant="outline" onClick={handleQuiz} disabled={aiLoading !== null}>
          {aiLoading === "quiz" ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <HelpCircle className="h-4 w-4" />
          )}
          Quiz
        </Button>
        <div className="ml-auto flex gap-2">
          <Button onClick={handleSave} disabled={saving}>
            <Save className="h-4 w-4" /> {saving ? "Saving..." : "Save"}
          </Button>
          <Button variant="ghost" onClick={handleDelete}>
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Meta */}
      <div className="grid gap-3 md:grid-cols-3">
        <div className="space-y-2">
          <Label htmlFor="title">Title</Label>
          <Input id="title" value={title} onChange={(e) => setTitle(e.target.value)} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="course">Course</Label>
          <Input
            id="course"
            value={course}
            onChange={(e) => setCourse(e.target.value)}
            placeholder="e.g. CS 101"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="tags">Tags</Label>
          <Input
            id="tags"
            value={tagsStr}
            onChange={(e) => setTagsStr(e.target.value)}
            placeholder="comma, separated"
          />
        </div>
      </div>

      {/* Two-pane editor */}
      <div className="grid gap-3 lg:grid-cols-2">
        <div className="space-y-2">
          <Label>Markdown</Label>
          <Textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            rows={22}
            className="h-full font-mono text-sm"
          />
        </div>
        <div className="space-y-2">
          <Label>Preview</Label>
          <div
            className="prose prose-sm dark:prose-invert min-h-[400px] max-w-none rounded-md border bg-card p-4"
            dangerouslySetInnerHTML={{ __html: preview }}
          />
        </div>
      </div>

      {/* AI Results */}
      {summary && (
        <Card>
          <CardHeader className="flex flex-row items-center gap-2 pb-2">
            <CardTitle className="text-base">AI Summary</CardTitle>
            <Badge variant="violet">AI</Badge>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <p>{summary.summary}</p>
            {summary.keyConcepts.length > 0 && (
              <div>
                <div className="mb-1 font-medium">Key concepts</div>
                <ul className="list-inside list-disc space-y-1 text-muted-foreground">
                  {summary.keyConcepts.map((k, i) => (
                    <li key={i}>{k}</li>
                  ))}
                </ul>
              </div>
            )}
            {summary.possibleExamTopics.length > 0 && (
              <div>
                <div className="mb-1 font-medium">Possible exam topics</div>
                <ul className="list-inside list-disc space-y-1 text-muted-foreground">
                  {summary.possibleExamTopics.map((k, i) => (
                    <li key={i}>{k}</li>
                  ))}
                </ul>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {(lastFlashcardCount !== null || lastQuizId) && (
        <Card>
          <CardContent className="flex flex-wrap items-center justify-between gap-3 p-4 text-sm">
            <div className="flex items-center gap-2">
              <Badge variant="violet">AI</Badge> Generated content
            </div>
            <div className="flex gap-2">
              {lastFlashcardCount !== null && (
                <Button variant="outline" asChild size="sm">
                  <Link href="/flashcards">Review {lastFlashcardCount} flashcards</Link>
                </Button>
              )}
              {lastQuizId && (
                <Button variant="outline" asChild size="sm">
                  <Link href={`/quizzes/${lastQuizId}`}>Take quiz</Link>
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

function friendlyAiError(error: { code: string; message: string }): string {
  if (error.code === "DISABLED") return "AI is disabled. Enable a provider in Settings.";
  if (error.code === "MISSING_KEY") return "Missing API key. Add it in Settings.";
  if (error.code === "OLLAMA_OFFLINE") return "Can't reach Ollama. Start Ollama locally.";
  if (error.code === "OLLAMA_MODEL_MISSING")
    return "Ollama model is missing. Run: ollama pull llama3.1";
  if (error.code === "TIMEOUT") return "Request timed out. Try again.";
  if (error.code === "INVALID_JSON") return "Invalid JSON response from AI.";
  return error.message || "AI request failed.";
}
