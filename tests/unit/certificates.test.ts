import { describe, expect, it } from "vitest";
import {
  buildCertificateNo,
  buildVerifyCode,
  isLevelComplete,
  randomSuffix,
} from "@/modules/certificates/eligibility";

describe("isLevelComplete", () => {
  it("lengkap bila semua pelajaran terbit selesai", () => {
    expect(isLevelComplete(20, 20)).toBe(true);
    expect(isLevelComplete(20, 21)).toBe(true);
  });
  it("belum lengkap bila masih ada sisa atau level kosong", () => {
    expect(isLevelComplete(20, 19)).toBe(false);
    expect(isLevelComplete(0, 0)).toBe(false);
  });
});

describe("buildCertificateNo", () => {
  it("format JDN-<LEVEL>-<YYYYMMDD>-<SUFFIX>", () => {
    const no = buildCertificateNo("N5", new Date(2026, 11, 10), "ab3k2q");
    expect(no).toBe("JDN-N5-20261210-AB3K2Q");
  });
});

describe("buildVerifyCode", () => {
  it("mengambil huruf/angka uppercase maks 8 char", () => {
    expect(buildVerifyCode("ab-3k2q9z77")).toBe("AB3K2Q9Z");
  });
});

describe("randomSuffix", () => {
  it("6 char dari alfabet tanpa karakter ambigu", () => {
    const s = randomSuffix();
    expect(s).toHaveLength(6);
    expect(s).toMatch(/^[A-HJ-NP-Z2-9]+$/);
  });
});
