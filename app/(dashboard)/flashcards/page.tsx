import { PageHeader } from "@/components/layout/page-header";
import { listDecksAction, listFlashcardsAction } from "./actions";
import { FlashcardsClient } from "./flashcards-client";

export const metadata = { title: "Flashcards" };

export default async function FlashcardsPage() {
  const decks = await listDecksAction();
  // Pre-load standalone deck cards if exists, else first deck
  const firstDeck = decks[0];
  const cards = firstDeck ? await listFlashcardsAction(firstDeck.id) : [];

  return (
    <div>
      <PageHeader
        title="Flashcards"
        description="Spaced repetition. Quality 0 = forgot, 5 = perfect."
      />
      <FlashcardsClient
        decks={decks.map((d) => ({
          id: d.id,
          title: d.title,
          count: d.count,
          dueCount: d.dueCount,
        }))}
        initialDeckId={firstDeck?.id ?? null}
        initialCards={cards.map((c) => ({ id: c.id, front: c.front, back: c.back }))}
      />
    </div>
  );
}
