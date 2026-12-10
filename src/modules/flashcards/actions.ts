"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { getCurrentUser } from "@/services/auth-service";
import {
  listFlashcardsForUser,
  saveFlashcardReview,
} from "@/repositories/flashcard-repository";
import { reviewCard } from "@/modules/flashcards/srs";
import type { ActionResult } from "@/modules/courses/actions";

/** Nilai satu kartu (grade SM-2 0–5) dan jadwalkan pengulangan berikutnya. */
export async function reviewFlashcardAction(
  flashcardId: string,
  grade: number
): Promise<ActionResult> {
  if (!isSupabaseConfigured()) {
    return { error: "Backend belum dikonfigurasi di lingkungan ini." };
  }
  const current = await getCurrentUser();
  if (!current) return { error: "Kamu harus masuk dulu." };

  const supabase = await createClient();
  try {
    const cards = await listFlashcardsForUser(supabase, current.user.id);
    const card = cards.find((c) => c.id === flashcardId);
    if (!card) return { error: "Kartu tidak ditemukan." };
    const state = card.review ?? {
      ease_factor: 2.5,
      interval_days: 0,
      repetitions: 0,
    };
    const result = reviewCard(state, grade);
    await saveFlashcardReview(supabase, current.user.id, flashcardId, grade, result);
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Gagal menyimpan review." };
  }
  revalidatePath("/student/flashcards");
  return { message: "Review tersimpan." };
}
