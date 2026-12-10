/**
 * Logika murni XP & streak — tanpa efek samping, mudah diuji unit.
 * Tanggal memakai format ISO "YYYY-MM-DD" (tanggal server).
 */

export interface StreakState {
  current_streak: number;
  longest_streak: number;
  last_activity_date: string | null;
  total_xp: number;
  level: number;
}

export const XP_PER_LESSON = 20;
export const XP_PER_QUIZ_POINT = 2;
export const XP_PER_LEVEL = 200;

export function levelForXp(totalXp: number): number {
  return Math.floor(totalXp / XP_PER_LEVEL) + 1;
}

function dayBefore(isoDate: string): string {
  const d = new Date(`${isoDate}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() - 1);
  return d.toISOString().slice(0, 10);
}

/**
 * Terapkan aktivitas belajar pada tanggal `today` dengan tambahan XP.
 * - Aktivitas di hari yang sama: streak tidak berubah.
 * - Kemarin terakhir aktif: streak +1.
 * - Lebih lama / belum pernah: streak mulai dari 1.
 */
export function applyActivity(
  state: StreakState,
  today: string,
  xpGain: number
): StreakState {
  let current = state.current_streak;
  if (state.last_activity_date === today) {
    // sudah tercatat hari ini
  } else if (state.last_activity_date === dayBefore(today)) {
    current = state.current_streak + 1;
  } else {
    current = 1;
  }
  const totalXp = state.total_xp + xpGain;
  return {
    current_streak: current,
    longest_streak: Math.max(state.longest_streak, current),
    last_activity_date: today,
    total_xp: totalXp,
    level: levelForXp(totalXp),
  };
}

export function todayIso(now: Date = new Date()): string {
  return now.toISOString().slice(0, 10);
}
