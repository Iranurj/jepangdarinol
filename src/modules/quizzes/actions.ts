"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { getCurrentUser } from "@/services/auth-service";
import { getQuizWithQuestions } from "@/repositories/course-repository";
import { saveQuizAttempt } from "@/repositories/progress-repository";
import { awardXp } from "@/services/progress-service";
import { scoreQuiz } from "@/modules/quizzes/scoring";
import { XP_PER_QUIZ_POINT } from "@/modules/progress/xp";

export interface SubmitQuizResult {
  error?: string;
  score?: number;
  maxScore?: number;
  passed?: boolean | null;
  attemptId?: string;
}

/**
 * Kirim jawaban kuis. Skor dihitung ulang di server dari data soal
 * (kunci jawaban di database), bukan dipercaya dari klien.
 */
export async function submitQuizAction(
  quizId: string,
  answers: Record<string, string | null>
): Promise<SubmitQuizResult> {
  if (!isSupabaseConfigured()) {
    return { error: "Backend belum dikonfigurasi di lingkungan ini." };
  }
  const current = await getCurrentUser();
  if (!current) return { error: "Kamu harus masuk dulu." };

  const supabase = await createClient();
  const quiz = await getQuizWithQuestions(supabase, quizId);
  if (!quiz) return { error: "Kuis tidak ditemukan." };

  const scored = scoreQuiz(quiz.questions, answers, {
    passScore: quiz.pass_score,
    maxScore: quiz.max_score,
  });

  try {
    const attemptId = await saveQuizAttempt(supabase, {
      userId: current.user.id,
      quizId,
      score: scored.score,
      maxScore: scored.maxScore,
      passed: scored.passed,
      answers: scored.results.map((r) => ({
        question_id: r.question_id,
        selected_option_id: r.selected_option_id,
        is_correct: r.is_correct,
      })),
    });
    const correctCount = scored.results.filter((r) => r.is_correct).length;
    if (correctCount > 0) {
      await awardXp(supabase, current.user.id, correctCount * XP_PER_QUIZ_POINT);
    }
    revalidatePath("/student");
    return {
      score: scored.score,
      maxScore: scored.maxScore,
      passed: scored.passed,
      attemptId,
    };
  } catch (e) {
    return {
      error: e instanceof Error ? e.message : "Gagal menyimpan hasil kuis.",
    };
  }
}
