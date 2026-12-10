"use client";

import { useState, useTransition } from "react";
import type { FlashcardWithReview } from "@/repositories/flashcard-repository";
import { reviewFlashcardAction } from "@/modules/flashcards/actions";

const GRADES = [
  { grade: 1, label: "Lupa", cls: "border-danger text-danger hover:bg-red-50" },
  { grade: 3, label: "Sulit", cls: "border-warm-500 text-navy-900 hover:bg-navy-50" },
  { grade: 4, label: "Bisa", cls: "border-accent-600 text-accent-700 hover:bg-accent-50" },
  { grade: 5, label: "Mudah", cls: "border-success text-success hover:bg-green-50" },
] as const;

/** Review flashcard bergaya SRS: lihat depan → balik → nilai ingatanmu. */
export function FlashcardReview({ cards }: { cards: FlashcardWithReview[] }) {
  const [queue, setQueue] = useState(cards);
  const [flipped, setFlipped] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const card = queue[0];

  if (!card) {
    return (
      <div className="rounded-2xl border border-navy-100 bg-navy-50 px-6 py-10 text-center">
        <p className="text-lg font-bold text-navy-900">Tidak ada kartu yang jatuh tempo 🎉</p>
        <p className="mt-2 text-navy-700">
          Semua kartu sudah direview. Kartu akan muncul lagi sesuai jadwal
          pengulangan berjarak (spaced repetition).
        </p>
        {message && (
          <p role="status" className="mt-3 text-sm text-success">
            {message}
          </p>
        )}
      </div>
    );
  }

  return (
    <div>
      <p className="text-sm font-semibold text-navy-600">
        {queue.length} kartu menunggu · Dek: {card.deck_name}
      </p>
      <button
        type="button"
        onClick={() => setFlipped((f) => !f)}
        aria-label={flipped ? "Kartu sisi belakang" : "Kartu sisi depan, klik untuk membalik"}
        className="mt-3 flex min-h-[220px] w-full items-center justify-center rounded-2xl border-2 border-navy-200 bg-white p-8 text-center shadow-sm"
      >
        <span className={flipped ? "text-xl text-navy-900" : "font-jp text-4xl font-bold text-navy-900"}>
          {flipped ? card.back : card.front}
        </span>
      </button>
      <p className="mt-2 text-center text-sm text-navy-600">
        {flipped ? "Seberapa kuat ingatanmu?" : "Ketuk kartu untuk melihat arti"}
      </p>

      {flipped && (
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {GRADES.map((g) => (
            <button
              key={g.grade}
              type="button"
              disabled={pending}
              className={`min-h-[44px] rounded-xl border-2 px-4 py-2 font-bold disabled:opacity-60 ${g.cls}`}
              onClick={() =>
                startTransition(async () => {
                  const result = await reviewFlashcardAction(card.id, g.grade);
                  if (result.error) setMessage(result.error);
                  else {
                    setMessage(null);
                    setQueue((q) => q.slice(1));
                    setFlipped(false);
                  }
                })
              }
            >
              {g.label}
            </button>
          ))}
        </div>
      )}
      {message && (
        <p role="alert" className="mt-3 text-sm text-danger">
          {message}
        </p>
      )}
    </div>
  );
}
