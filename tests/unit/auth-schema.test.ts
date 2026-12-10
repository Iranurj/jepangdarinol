import { describe, expect, it } from "vitest";
import {
  forgotPasswordSchema,
  loginSchema,
  registerSchema,
} from "@/lib/validation/auth";

describe("registerSchema", () => {
  const valid = {
    displayName: "Ira",
    email: "ira@example.com",
    password: "rahasia123",
    confirmPassword: "rahasia123",
  };

  it("menerima data valid", () => {
    expect(registerSchema.safeParse(valid).success).toBe(true);
  });

  it("menolak email tidak valid", () => {
    expect(registerSchema.safeParse({ ...valid, email: "bukan-email" }).success).toBe(false);
  });

  it("menolak kata sandi < 8 karakter", () => {
    expect(
      registerSchema.safeParse({ ...valid, password: "abc", confirmPassword: "abc" }).success
    ).toBe(false);
  });

  it("menolak konfirmasi kata sandi berbeda", () => {
    expect(
      registerSchema.safeParse({ ...valid, confirmPassword: "lainsekali" }).success
    ).toBe(false);
  });

  it("menolak nama terlalu pendek", () => {
    expect(registerSchema.safeParse({ ...valid, displayName: "I" }).success).toBe(false);
  });
});

describe("loginSchema & forgotPasswordSchema", () => {
  it("login menerima email + sandi terisi", () => {
    expect(loginSchema.safeParse({ email: "a@b.co", password: "x" }).success).toBe(true);
    expect(loginSchema.safeParse({ email: "a@b.co", password: "" }).success).toBe(false);
  });

  it("lupa sandi hanya butuh email valid", () => {
    expect(forgotPasswordSchema.safeParse({ email: "a@b.co" }).success).toBe(true);
    expect(forgotPasswordSchema.safeParse({ email: "salah" }).success).toBe(false);
  });
});
