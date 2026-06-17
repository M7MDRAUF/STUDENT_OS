"use client";
import * as React from "react";
import { toast } from "sonner";
import { Layers } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { EmptyState } from "@/components/layout/page-header";
import { cn } from "@/lib/utils";
import { listFlashcardsAction, reviewFlashcardAction } from "./actions";

type Deck = { id: string | null; title: string; count: number; dueCount: number };
type FlashcardItemData = { id: string; front: string; back: string };

export function FlashcardsClient({
  decks,
  initialDeckId,
  initialCards,
}: {
  decks: Deck[];
  initialDeckId: string | null;
  initialCards: FlashcardItemData[];
}) {
  const [activeId, setActiveId] = React.useState<string | null>(initialDeckId);
  const [cards, setCards] = React.useState<FlashcardItemData[]>(initialCards);
  const [idx, setIdx] = React.useState(0);
  const [revealed, setRevealed] = React.useState(false);
  const [loading, setLoading] = React.useState(false);

  async function loadDeck(id: string | null) {
    setActiveId(id);
    setLoading(true);
    try {
      const fresh = await listFlashcardsAction(id);
      setCards(fresh.map((c) => ({ id: c.id, front: c.front, back: c.back })));
      setIdx(0);
      setRevealed(false);
    } finally {
      setLoading(false);
    }
  }

  async function rate(quality: number) {
    const card = cards[idx];
    if (!card) return;
    try {
      await reviewFlashcardAction(card.id, { quality });
    } catch {
      toast.error("Could not save review.");
    }
    setRevealed(false);
    setIdx((i) => i + 1);
  }

  if (decks.length === 0) {
    return (
      <EmptyState
        icon={Layers}
        title="No flashcards yet"
        description="Generate flashcards from any note using the AI toolbar."
      />
    );
  }

  const current = cards[idx];
  const done = idx >= cards.length;

  return (
    <div className="grid gap-4 lg:grid-cols-[300px_1fr]">
      {/* Decks */}
      <div className="space-y-2">
        <h3 className="text-sm font-semibold text-muted-foreground">Decks</h3>
        {decks.map((d) => (
          <button
            key={d.id ?? "standalone"}
            onClick={() => loadDeck(d.id)}
            className={cn(
              "w-full rounded-xl border p-3 text-left transition hover:border-primary/50",
              activeId === d.id && "border-primary bg-primary/5",
            )}
          >
            <div className="font-medium">{d.title}</div>
            <div className="mt-1 flex gap-2 text-xs text-muted-foreground">
              <span>{d.count} cards</span>
              {d.dueCount > 0 && <Badge variant="warning">{d.dueCount} due</Badge>}
            </div>
          </button>
        ))}
      </div>

      {/* Review */}
      <div>
        {loading ? (
          <div className="h-64 animate-pulse rounded-2xl bg-muted" />
        ) : cards.length === 0 ? (
          <EmptyState icon={Layers} title="No cards in this deck" description="Try another deck." />
        ) : done ? (
          <Card>
            <CardContent className="p-8 text-center">
              <h3 className="text-xl font-semibold">Session complete</h3>
              <p className="mt-1 text-sm text-muted-foreground">Reviewed {cards.length} cards.</p>
              <Button className="mt-4" onClick={() => loadDeck(activeId)}>
                Reload deck
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            <div className="space-y-1">
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>
                  Card {idx + 1} of {cards.length}
                </span>
                <span>{Math.round((idx / cards.length) * 100)}%</span>
              </div>
              <Progress value={(idx / cards.length) * 100} />
            </div>
            <Card className="min-h-[260px]">
              <CardContent className="space-y-4 p-8">
                <div className="text-xs uppercase text-muted-foreground">Front</div>
                <div className="text-lg font-medium">{current.front}</div>
                {revealed && (
                  <>
                    <div className="border-t pt-4 text-xs uppercase text-muted-foreground">
                      Back
                    </div>
                    <div className="whitespace-pre-wrap text-base">{current.back}</div>
                  </>
                )}
              </CardContent>
            </Card>
            {!revealed ? (
              <Button onClick={() => setRevealed(true)}>Reveal answer</Button>
            ) : (
              <div className="flex flex-wrap gap-2">
                {[0, 1, 2, 3, 4, 5].map((q) => (
                  <Button key={q} variant="outline" onClick={() => rate(q)}>
                    {q}
                  </Button>
                ))}
                <p className="w-full text-xs text-muted-foreground">0 = forgot, 5 = perfect</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
