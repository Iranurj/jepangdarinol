import { describe, expect, it } from "vitest";
import {
  planCodesCoverLevel,
  requiredPlanCodes,
} from "@/services/subscription-service";

describe("requiredPlanCodes", () => {
  it("N5 butuh paket N5 atau BUNDEL; N4 butuh N4 atau BUNDEL", () => {
    expect(requiredPlanCodes("N5")).toEqual(["N5", "BUNDEL"]);
    expect(requiredPlanCodes("N4")).toEqual(["N4", "BUNDEL"]);
    expect(requiredPlanCodes("FASE0")).toEqual([]);
  });
});

describe("planCodesCoverLevel", () => {
  const n5 = { code: "N5", is_premium: true };
  const n4 = { code: "N4", is_premium: true };
  const fase0 = { code: "FASE0", is_premium: false };

  it("level non-premium selalu terbuka", () => {
    expect(planCodesCoverLevel([], fase0)).toBe(true);
  });

  it("tanpa paket, level premium tertutup", () => {
    expect(planCodesCoverLevel([], n5)).toBe(false);
  });

  it("paket yang sesuai membuka levelnya saja", () => {
    expect(planCodesCoverLevel(["N5"], n5)).toBe(true);
    expect(planCodesCoverLevel(["N5"], n4)).toBe(false);
    expect(planCodesCoverLevel(["N4"], n4)).toBe(true);
  });

  it("BUNDEL membuka N5 dan N4", () => {
    expect(planCodesCoverLevel(["BUNDEL"], n5)).toBe(true);
    expect(planCodesCoverLevel(["BUNDEL"], n4)).toBe(true);
  });
});
