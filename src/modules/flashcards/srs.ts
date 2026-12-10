/**
 * Algoritma spaced repetition SM-2 (disederhanakan) — fungsi murni.
 * Grade: 0–5 (0 = lupa total, 5 = sangat mudah). Grade < 3 mengulang dari awal.
 */

export interface SrsState {
  ease_factor: number;
  interval_days: number;
  repetitions: number;
}

export interface SrsResult extends SrsState {
  due_at: string; // ISO timestamp
}

const MIN_EASE = 1.3;
const DAY_MS = 24 * 60 * 60 * 1000;

export function reviewCard(
  state: SrsState,
  grade: number,
  now: Date = new Date()
): SrsResult {
  const g = Math.min(5, Math.max(0, Math.round(grade)));

  let { ease_factor, interval_days, repetitions } = state;

  if (g < 3) {
    repetitions = 0;
    interval_days = 1;
  } else {
    repetitions += 1;
    if (repetitions === 1) interval_days = 1;
    else if (repetitions === 2) interval_days = 6;
    else interval_days = Math.round(interval_days * ease_factor);
  }

  ease_factor = Math.max(
    MIN_EASE,
    ease_factor + (0.1 - (5 - g) * (0.08 + (5 - g) * 0.02))
  );

  return {
    ease_factor: Math.round(ease_factor * 100) / 100,
    interval_days,
    repetitions,
    due_at: new Date(now.getTime() + interval_days * DAY_MS).toISOString(),
  };
}
