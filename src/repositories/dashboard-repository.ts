import type { SupabaseClient } from "@supabase/supabase-js";
import { listCompletedLessonIds } from "@/repositories/progress-repository";

/** Agregasi untuk dashboard siswa, pengajar, dan admin. */

export interface LevelProgress {
  levelId: string;
  code: string;
  title: string;
  totalLessons: number;
  completedLessons: number;
}

export async function getProgressByLevel(
  supabase: SupabaseClient,
  userId: string
): Promise<LevelProgress[]> {
  const { data: levels, error } = await supabase
    .from("course_levels")
    .select("id, code, title, sort_order, modules(id, lessons(id))")
    .eq("is_published", true)
    .order("sort_order");
  if (error) throw new Error(`Gagal membaca progres per level: ${error.message}`);

  const completed = new Set(await listCompletedLessonIds(supabase, userId));

  type LevelRow = {
    id: string;
    code: string;
    title: string;
    modules?: { lessons?: { id: string }[] }[];
  };
  return ((levels as LevelRow[]) ?? []).map((level) => {
    const lessonIds = (level.modules ?? []).flatMap((m) =>
      (m.lessons ?? []).map((l) => l.id)
    );
    return {
      levelId: level.id,
      code: level.code,
      title: level.title,
      totalLessons: lessonIds.length,
      completedLessons: lessonIds.filter((id) => completed.has(id)).length,
    };
  });
}

export interface AchievementRow {
  id: string;
  code: string;
  name: string;
  description: string | null;
  xp_reward: number;
  earned: boolean;
}

export async function listAchievementsForUser(
  supabase: SupabaseClient,
  userId: string
): Promise<AchievementRow[]> {
  const { data: all, error } = await supabase
    .from("achievements")
    .select("id, code, name, description, xp_reward")
    .order("xp_reward");
  if (error) throw new Error(`Gagal membaca pencapaian: ${error.message}`);
  const { data: earned, error: earnedError } = await supabase
    .from("user_achievements")
    .select("achievement_id")
    .eq("user_id", userId);
  if (earnedError) {
    throw new Error(`Gagal membaca pencapaian pengguna: ${earnedError.message}`);
  }
  const earnedIds = new Set(
    ((earned as { achievement_id: string }[]) ?? []).map((r) => r.achievement_id)
  );
  type Row = Omit<AchievementRow, "earned">;
  return ((all as Row[]) ?? []).map((a) => ({ ...a, earned: earnedIds.has(a.id) }));
}

export interface StudentProgressRow {
  userId: string;
  displayName: string | null;
  completedLessons: number;
  totalXp: number;
  level: number;
  currentStreak: number;
}

export async function listStudentProgress(
  supabase: SupabaseClient,
  limit = 100
): Promise<StudentProgressRow[]> {
  const { data: students, error } = await supabase
    .from("profiles")
    .select("id, display_name")
    .eq("role_id", "STUDENT")
    .order("created_at", { ascending: false })
    .limit(limit);
  if (error) throw new Error(`Gagal membaca siswa: ${error.message}`);

  const rows: StudentProgressRow[] = [];
  for (const s of (students as { id: string; display_name: string | null }[]) ?? []) {
    const [completedIds, streakRes] = await Promise.all([
      listCompletedLessonIds(supabase, s.id),
      supabase
        .from("learning_streaks")
        .select("total_xp, level, current_streak")
        .eq("user_id", s.id)
        .maybeSingle(),
    ]);
    const streak = streakRes.data as {
      total_xp: number;
      level: number;
      current_streak: number;
    } | null;
    rows.push({
      userId: s.id,
      displayName: s.display_name,
      completedLessons: completedIds.length,
      totalXp: streak?.total_xp ?? 0,
      level: streak?.level ?? 1,
      currentStreak: streak?.current_streak ?? 0,
    });
  }
  return rows;
}

export async function countRows(
  supabase: SupabaseClient,
  table: string,
  filter?: { column: string; value: string | boolean }
): Promise<number> {
  let query = supabase.from(table).select("id", { count: "exact", head: true });
  if (filter) query = query.eq(filter.column, filter.value);
  const { count, error } = await query;
  if (error) throw new Error(`Gagal menghitung ${table}: ${error.message}`);
  return count ?? 0;
}

export async function sumPaidPayments(supabase: SupabaseClient): Promise<number> {
  const { data, error } = await supabase
    .from("payments")
    .select("amount_idr")
    .eq("status", "paid");
  if (error) throw new Error(`Gagal menjumlah pembayaran: ${error.message}`);
  return ((data as { amount_idr: number }[]) ?? []).reduce(
    (sum, r) => sum + r.amount_idr,
    0
  );
}
