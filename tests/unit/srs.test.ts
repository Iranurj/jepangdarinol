import { describe, expect, it } from "vitest";
import { reviewCard, type SrsState } from "@/modules/flashcards/srs";

const fresh: SrsState = { ease_factor: 2.5, interval_days: 0, repetitions: 0 };
const NOW = new Date("2026-12-10T00:00:00Z");

describe("reviewCard (SM-2)", () => {
  it("grade baik pertama: interval 1 hari, repetisi 1", () => {
    const r = reviewCard(fresh, 4, NOW);
    expect(r.interval_days).toBe(1);
    expect(r.repetitions).toBe(1);
    expect(r.due_at).toBe("2026-12-11T00:00:00.000Z");
  });

  it("grade baik kedua: interval 6 hari", () => {
    const r = reviewCard({ ease_factor: 2.5, interval_days: 1, repetitions: 1 }, 4, NOW);
    expect(r.interval_days).toBe(6);
    expect(r.repetitions).toBe(2);
  });

  it("grade baik ketiga: interval = interval sebelumnya × ease factor", () => {
    const r = reviewCard({ ease_factor: 2.5, interval_days: 6, repetitions: 2 }, 4, NOW);
    expect(r.interval_days).toBe(15);
  });

  it("grade < 3 mengulang dari awal dengan interval 1 hari", () => {
    const r = reviewCard({ ease_factor: 2.5, interval_days: 30, repetitions: 5 }, 1, NOW);
    expect(r.repetitions).toBe(0);
    expect(r.interval_days).toBe(1);
  });

  it("ease factor tidak turun di bawah 1.3", () => {
    const r = reviewCard({ ease_factor: 1.3, interval_days: 1, repetitions: 0 }, 0, NOW);
    expect(r.ease_factor).toBeGreaterThanOrEqual(1.3);
  });

  it("grade di luar rentang dijepit ke 0–5", () => {
    const r = reviewCard(fresh, 99, NOW);
    expect(r.repetitions).toBe(1);
  });
});
