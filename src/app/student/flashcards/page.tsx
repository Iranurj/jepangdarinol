import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { requireRole } from "@/services/auth-service";
import { listFlashcardsForUser } from "@/repositories/flashcard-repository";
import { FlashcardReview } from "@/modules/flashcards/components/flashcard-review";
import { BackendNotice } from "@/components/layout/backend-notice";

export const metadata: Metadata = { title: "Flashcards — Jepang dari Nol" };

export default async function FlashcardsPage() {
  const { user } = await requireRole("STUDENT", "INSTRUCTOR", "ADMIN");

  if (!isSupabaseConfigured()) {
    return (
      <main className="mx-auto max-w-3xl px-5 py-10">
        <BackendNotice />
      </main>
    );
  }

  const supabase = await createClient();
  const cards = await listFlashcardsForUser(supabase, user.id);
  const now = Date.now();
  const due = cards.filter(
    (c) => !c.review || new Date(c.review.due_at).getTime() <= now
  );

  return (
    <main className="mx-auto max-w-3xl px-5 py-10">
      <h1 className="text-3xl font-extrabold text-navy-900">Flashcards</h1>
      <p className="mb-6 mt-2 text-navy-700">
        Review dengan pengulangan berjarak: kartu yang sulit akan muncul lebih
        sering, yang mudah lebih jarang. Total {cards.length} kartu di dek kamu.
      </p>
      {cards.length === 0 ? (
        <p className="rounded-2xl border border-navy-100 bg-navy-50 px-6 py-8 text-center text-navy-700">
          Belum ada flashcard. Kartu ditambahkan pengajar dari kosakata modul.
        </p>
      ) : (
        <FlashcardReview cards={due} />
      )}
    </main>
  );
}
