import type { SupabaseClient } from "@supabase/supabase-js";
import {
  getStreak,
  markLessonCompleted,
  saveStreakState,
} from "@/repositories/progress-repository";
import {
  applyActivity,
  todayIso,
  XP_PER_LESSON,
  type StreakState,
} from "@/modules/progress/xp";
import { maybeIssueCertificateForLesson } from "@/services/certificate-service";

const EMPTY_STREAK: StreakState = {
  current_streak: 0,
  longest_streak: 0,
  last_activity_date: null,
  total_xp: 0,
  level: 1,
};

/** Tambah XP + perbarui streak untuk aktivitas hari ini. */
export async function awardXp(
  supabase: SupabaseClient,
  userId: string,
  xpGain: number
): Promise<StreakState> {
  const current = (await getStreak(supabase, userId)) ?? EMPTY_STREAK;
  const next = applyActivity(
    {
      current_streak: current.current_streak,
      longest_streak: current.longest_streak,
      last_activity_date: current.last_activity_date,
      total_xp: current.total_xp,
      level: current.level,
    },
    todayIso(),
    xpGain
  );
  await saveStreakState(supabase, userId, next);
  return next;
}

/** Tandai pelajaran selesai + beri XP pelajaran + periksa sertifikat level. */
export async function completeLesson(
  supabase: SupabaseClient,
  userId: string,
  lessonId: string
): Promise<StreakState> {
  await markLessonCompleted(supabase, userId, lessonId);
  const state = await awardXp(supabase, userId, XP_PER_LESSON);
  // Penerbitan sertifikat tidak boleh menggagalkan penyelesaian pelajaran.
  await maybeIssueCertificateForLesson(supabase, userId, lessonId);
  return state;
}
