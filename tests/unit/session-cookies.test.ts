import { describe, expect, it } from "vitest";
import {
  shouldStripLifetime,
  stripCookieLifetime,
} from "@/lib/auth/session-cookies";

describe("shouldStripLifetime", () => {
  it("mencabut masa berlaku cookie auth Supabase berisi token saat sesi-saja", () => {
    expect(shouldStripLifetime("sb-abc-auth-token", "token", true)).toBe(true);
  });
  it("tidak menyentuh cookie penghapusan (nilai kosong)", () => {
    expect(shouldStripLifetime("sb-abc-auth-token", "", true)).toBe(false);
  });
  it("tidak menyentuh cookie non-Supabase", () => {
    expect(shouldStripLifetime("jdn-session-only", "1", true)).toBe(false);
  });
  it("tidak mencabut apa pun bila Ingat Saya aktif", () => {
    expect(shouldStripLifetime("sb-abc-auth-token", "token", false)).toBe(false);
  });
});

describe("stripCookieLifetime", () => {
  it("membuang maxAge & expires, mempertahankan opsi lain", () => {
    const out = stripCookieLifetime({
      path: "/",
      httpOnly: true,
      maxAge: 3600,
      expires: new Date(),
    });
    expect(out.maxAge).toBeUndefined();
    expect(out.expires).toBeUndefined();
    expect(out.path).toBe("/");
    expect(out.httpOnly).toBe(true);
  });
});
