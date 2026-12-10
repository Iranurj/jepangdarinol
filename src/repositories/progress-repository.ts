import type { SupabaseClient } from "@supabase/supabase-js";
import type { LearningStreak } from "@/types";
import type { StreakState } from "@/modules/progress/xp";

/** Akses data progres belajar, enrollment, percobaan kuis, dan streak/XP. */

export async function enrollUserInCourse(
  supabase: SupabaseClient,
  userId: string,
  courseId: string
): Promise<void> {
  const { error } = await supabase
    .from("enrollments")
    .upsert(
      { user_id: userId, course_id: courseId },
      { onConflict: "user_id,course_id" }
    );
  if (error) throw new Error(`Gagal mendaftar kursus: ${error.message}`);
}

export async function isEnrolled(
  supabase: SupabaseClient,
  userId: string,
  courseId: string
): Promise<boolean> {
  const { data, error } = await supabase
    .from("enrollments")
    .select("id")
    .eq("user_id", userId)
    .eq("course_id", courseId)
    .maybeSingle();
  if (error) throw new Error(`Gagal memeriksa enrollment: ${error.message}`);
  return Boolean(data);
}

export async function listEnrolledCourseIds(
  supabase: SupabaseClient,
  userId: string
): Promise<string[]> {
  const { data, error } = await supabase
    .from("enrollments")
    .select("course_id")
    .eq("user_id", userId);
  if (error) throw new Error(`Gagal membaca enrollment: ${error.message}`);
  return ((data as { course_id: string }[]) ?? []).map((r) => r.course_id);
}

export async function markLessonCompleted(
  supabase: SupabaseClient,
  userId: string,
  lessonId: string
): Promise<void> {
  const { error } = await supabase.from("lesson_progress").upsert(
    {
      user_id: userId,
      lesson_id: lessonId,
      status: "completed",
      completed_at: new Date().toISOString(),
    },
    { onConflict: "user_id,lesson_id" }
  );
  if (error) throw new Error(`Gagal menyimpan progres: ${error.message}`);
}

export async function listCompletedLessonIds(
  supabase: SupabaseClient,
  userId: string
): Promise<string[]> {
  const { data, error } = await supabase
    .from("lesson_progress")
    .select("lesson_id")
    .eq("user_id", userId)
    .eq("status", "completed");
  if (error) throw new Error(`Gagal membaca progres: ${error.message}`);
  return ((data as { lesson_id: string }[]) ?? []).map((r) => r.lesson_id);
}

export async function countCompletedLessons(
  supabase: SupabaseClient,
  userId: string
): Promise<number> {
  const { count, error } = await supabase
    .from("lesson_progress")
    .select("id", { count: "exact", head: true })
    .eq("user_id", userId)
    .eq("status", "completed");
  if (error) throw new Error(`Gagal menghitung progres: ${error.message}`);
  return count ?? 0;
}

export async function getStreak(
  supabase: SupabaseClient,
  userId: string
): Promise<LearningStreak | null> {
  const { data, error } = await supabase
    .from("learning_streaks")
    .select(
      "user_id, current_streak, longest_streak, last_activity_date, total_xp, level"
    )
    .eq("user_id", userId)
    .maybeSingle();
  if (error) throw new Error(`Gagal membaca streak: ${error.message}`);
  return (data as LearningStreak | null) ?? null;
}

export async function saveStreakState(
  supabase: SupabaseClient,
  userId: string,
  state: StreakState
): Promise<void> {
  const { error } = await supabase.from("learning_streaks").upsert(
    { user_id: userId, ...state },
    { onConflict: "user_id" }
  );
  if (error) throw new Error(`Gagal menyimpan XP/streak: ${error.message}`);
}

export interface QuizAnswerInput {
  question_id: string;
  selected_option_id: string | null;
  is_correct: boolean;
}

export async function saveQuizAttempt(
  supabase: SupabaseClient,
  input: {
    userId: string;
    quizId: string;
    score: number;
    maxScore: number;
    passed: boolean | null;
    answers: QuizAnswerInput[];
  }
): Promise<string> {
  const { data, error } = await supabase
    .from("quiz_attempts")
    .insert({
      user_id: input.userId,
      quiz_id: input.quizId,
      submitted_at: new Date().toISOString(),
      score: input.score,
      max_score: input.maxScore,
      passed: input.passed,
    })
    .select("id")
    .single();
  if (error) throw new Error(`Gagal menyimpan percobaan kuis: ${error.message}`);
  const attemptId = (data as { id: string }).id;

  if (input.answers.length > 0) {
    const { error: answersError } = await supabase.from("quiz_answers").insert(
      input.answers.map((a) => ({ attempt_id: attemptId, ...a }))
    );
    if (answersError) {
      throw new Error(`Gagal menyimpan jawaban kuis: ${answersError.message}`);
    }
  }
  return attemptId;
}
