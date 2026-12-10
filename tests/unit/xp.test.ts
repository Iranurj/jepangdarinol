import { describe, expect, it } from "vitest";
import {
  applyActivity,
  levelForXp,
  type StreakState,
} from "@/modules/progress/xp";

const empty: StreakState = {
  current_streak: 0,
  longest_streak: 0,
  last_activity_date: null,
  total_xp: 0,
  level: 1,
};

describe("levelForXp", () => {
  it("200 XP per level", () => {
    expect(levelForXp(0)).toBe(1);
    expect(levelForXp(199)).toBe(1);
    expect(levelForXp(200)).toBe(2);
    expect(levelForXp(450)).toBe(3);
  });
});

describe("applyActivity", () => {
  it("aktivitas pertama: streak 1 dan XP bertambah", () => {
    const r = applyActivity(empty, "2026-12-10", 20);
    expect(r.current_streak).toBe(1);
    expect(r.longest_streak).toBe(1);
    expect(r.total_xp).toBe(20);
    expect(r.last_activity_date).toBe("2026-12-10");
  });

  it("hari yang sama: streak tidak berubah, XP tetap bertambah", () => {
    const state = { ...empty, current_streak: 3, longest_streak: 3, last_activity_date: "2026-12-10", total_xp: 60 };
    const r = applyActivity(state, "2026-12-10", 20);
    expect(r.current_streak).toBe(3);
    expect(r.total_xp).toBe(80);
  });

  it("keesokan hari: streak +1", () => {
    const state = { ...empty, current_streak: 3, longest_streak: 5, last_activity_date: "2026-12-09", total_xp: 60 };
    const r = applyActivity(state, "2026-12-10", 20);
    expect(r.current_streak).toBe(4);
    expect(r.longest_streak).toBe(5);
  });

  it("jeda lebih dari sehari: streak mulai lagi dari 1", () => {
    const state = { ...empty, current_streak: 7, longest_streak: 7, last_activity_date: "2026-12-01", total_xp: 300 };
    const r = applyActivity(state, "2026-12-10", 20);
    expect(r.current_streak).toBe(1);
    expect(r.longest_streak).toBe(7);
    expect(r.level).toBe(2);
  });
});
