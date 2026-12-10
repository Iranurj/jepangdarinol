import type { SupabaseClient } from "@supabase/supabase-js";
import type { Flashcard } from "@/types";
import type { SrsResult } from "@/modules/flashcards/srs";

export interface FlashcardWithReview extends Flashcard {
  review: {
    ease_factor: number;
    interval_days: number;
    repetitions: number;
    due_at: string;
  } | null;
}

/** Kartu sistem (user_id null) + kartu milik pengguna. */
export async function listFlashcardsForUser(
  supabase: SupabaseClient,
  userId: string
): Promise<FlashcardWithReview[]> {
  const { data: cards, error } = await supabase
    .from("flashcards")
    .select("id, user_id, vocabulary_id, deck_name, front, back")
    .or(`user_id.is.null,user_id.eq.${userId}`)
    .order("created_at");
  if (error) throw new Error(`Gagal membaca flashcard: ${error.message}`);

  const { data: reviews, error: reviewError } = await supabase
    .from("flashcard_reviews")
    .select("flashcard_id, ease_factor, interval_days, repetitions, due_at")
    .eq("user_id", userId);
  if (reviewError) {
    throw new Error(`Gagal membaca jadwal review: ${reviewError.message}`);
  }

  type ReviewRow = {
    flashcard_id: string;
    ease_factor: number;
    interval_days: number;
    repetitions: number;
    due_at: string;
  };
  const byCard = new Map<string, ReviewRow>(
    ((reviews as ReviewRow[]) ?? []).map((r) => [r.flashcard_id, r])
  );
  return ((cards as Flashcard[]) ?? []).map((card) => {
    const r = byCard.get(card.id);
    return {
      ...card,
      review: r
        ? {
            ease_factor: Number(r.ease_factor),
            interval_days: r.interval_days,
            repetitions: r.repetitions,
            due_at: r.due_at,
          }
        : null,
    };
  });
}

export async function saveFlashcardReview(
  supabase: SupabaseClient,
  userId: string,
  flashcardId: string,
  grade: number,
  result: SrsResult
): Promise<void> {
  const { error } = await supabase.from("flashcard_reviews").upsert(
    {
      user_id: userId,
      flashcard_id: flashcardId,
      ease_factor: result.ease_factor,
      interval_days: result.interval_days,
      repetitions: result.repetitions,
      last_grade: grade,
      due_at: result.due_at,
    },
    { onConflict: "user_id,flashcard_id" }
  );
  if (error) throw new Error(`Gagal menyimpan review: ${error.message}`);
}
