"use client";
import { useState } from "react";
import { Layers, ListChecks } from "lucide-react";
import { SectionTitle } from "@/components/ui";
import { Flashcards } from "./flashcards";
import { QuestionBrowser } from "./question-browser";
import { ALL, scrollToEl } from "./shared";

/** Flashcards plus the browsable bank. "Practice" on a category restarts the deck with it. */
export function PracticeWorkspace() {
  const [deckStart, setDeckStart] = useState({ category: ALL, n: 0 });

  const practice = (category: string) => {
    setDeckStart((d) => ({ category, n: d.n + 1 }));
    requestAnimationFrame(() => scrollToEl(document.getElementById("deck-title")));
  };

  return (
    <>
      <section id="deck" aria-labelledby="deck-title" className="mt-10">
        <SectionTitle
          icon={<Layers size={20} aria-hidden className="text-muted" />}
          title={
            <span id="deck-title" tabIndex={-1} className="rounded-md">
              Flashcards
            </span>
          }
          subtitle="Pick a category, answer out loud, then reveal the model answer and rate yourself."
        />
        <Flashcards key={deckStart.n} initialCategory={deckStart.category} />
      </section>
      <section id="browse" aria-labelledby="browse-title" className="mt-12">
        <SectionTitle
          icon={<ListChecks size={20} aria-hidden className="text-muted" />}
          title={<span id="browse-title">Browse all questions</span>}
          subtitle="Every question by category. Open a row to read the model answer and rate it."
        />
        <QuestionBrowser onPractice={practice} />
      </section>
    </>
  );
}
