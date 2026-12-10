"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { SESSION_ONLY_COOKIE } from "@/lib/auth/session-cookies";
import {
  isSupabaseConfigured,
  SUPABASE_NOT_CONFIGURED_MESSAGE,
} from "@/lib/supabase/config";
import {
  forgotPasswordSchema,
  loginSchema,
  registerSchema,
  resetPasswordSchema,
  type ForgotPasswordInput,
  type LoginInput,
  type RegisterInput,
  type ResetPasswordInput,
} from "@/lib/validation/auth";
import { getProfileById } from "@/repositories/profile-repository";
import { roleHome } from "@/types";

export interface AuthActionResult {
  error?: string;
  message?: string;
}

function appUrl(): string {
  return process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
}

function firstError(error: { issues: { message: string }[] }): AuthActionResult {
  return { error: error.issues[0]?.message ?? "Data tidak valid" };
}

export async function registerAction(
  input: RegisterInput
): Promise<AuthActionResult> {
  if (!isSupabaseConfigured()) return { error: SUPABASE_NOT_CONFIGURED_MESSAGE };
  const parsed = registerSchema.safeParse(input);
  if (!parsed.success) return firstError(parsed.error);

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: {
      data: { display_name: parsed.data.displayName },
      emailRedirectTo: `${appUrl()}/auth/callback`,
    },
  });
  if (error) return { error: `Pendaftaran gagal: ${error.message}` };

  // Bila konfirmasi email nonaktif, sesi langsung tersedia → masuk dashboard.
  if (data.session) redirect("/student");
  redirect("/login?terdaftar=1");
}

export async function loginAction(
  input: LoginInput
): Promise<AuthActionResult> {
  if (!isSupabaseConfigured()) return { error: SUPABASE_NOT_CONFIGURED_MESSAGE };
  const parsed = loginSchema.safeParse(input);
  if (!parsed.success) return firstError(parsed.error);

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword({
    email: parsed.data.email,
    password: parsed.data.password,
  });
  if (error) return { error: "Email atau kata sandi salah." };
  if (!data.user) return { error: "Login gagal. Coba lagi." };

  // Ingat saya: tanpa centang → tanam penanda sesi-saja (cookie sesi);
  // middleware mencabut masa berlaku cookie auth selama penanda ada.
  const cookieStore = await cookies();
  if (parsed.data.rememberMe) {
    cookieStore.set(SESSION_ONLY_COOKIE, "", { path: "/", maxAge: 0 });
  } else {
    cookieStore.set(SESSION_ONLY_COOKIE, "1", {
      path: "/",
      httpOnly: true,
      sameSite: "lax",
    });
  }

  const profile = await getProfileById(supabase, data.user.id);
  redirect(roleHome(profile?.role_id ?? "STUDENT"));
}

export async function logoutAction(): Promise<void> {
  if (isSupabaseConfigured()) {
    const supabase = await createClient();
    await supabase.auth.signOut();
  }
  const cookieStore = await cookies();
  cookieStore.set(SESSION_ONLY_COOKIE, "", { path: "/", maxAge: 0 });
  redirect("/");
}

export async function forgotPasswordAction(
  input: ForgotPasswordInput
): Promise<AuthActionResult> {
  if (!isSupabaseConfigured()) return { error: SUPABASE_NOT_CONFIGURED_MESSAGE };
  const parsed = forgotPasswordSchema.safeParse(input);
  if (!parsed.success) return firstError(parsed.error);

  const supabase = await createClient();
  // Pesan selalu generik agar tidak membocorkan email mana yang terdaftar.
  await supabase.auth.resetPasswordForEmail(parsed.data.email, {
    redirectTo: `${appUrl()}/auth/callback?next=/reset-password`,
  });
  return {
    message:
      "Bila email itu terdaftar, tautan atur ulang kata sandi sudah dikirim. Periksa kotak masuk email kamu.",
  };
}

export async function resetPasswordAction(
  input: ResetPasswordInput
): Promise<AuthActionResult> {
  if (!isSupabaseConfigured()) return { error: SUPABASE_NOT_CONFIGURED_MESSAGE };
  const parsed = resetPasswordSchema.safeParse(input);
  if (!parsed.success) return firstError(parsed.error);

  const supabase = await createClient();
  const { error } = await supabase.auth.updateUser({
    password: parsed.data.password,
  });
  if (error) return { error: `Gagal mengatur kata sandi baru: ${error.message}` };
  redirect("/login?kata-sandi-diubah=1");
}
