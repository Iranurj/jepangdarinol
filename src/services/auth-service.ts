import { redirect } from "next/navigation";
import type { User } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { getProfileById } from "@/repositories/profile-repository";
import { roleHome, type Profile, type UserRole } from "@/types";

export interface CurrentUser {
  user: User;
  profile: Profile;
}

/**
 * Pengguna saat ini beserta profilnya (server-side).
 * Mengembalikan null bila belum login / backend belum dikonfigurasi.
 * Bila baris profil belum ada (mis. migrasi 0003 belum jalan), profil
 * dibuat on-the-fly dengan peran STUDENT agar pengguna tidak terkunci.
 */
export async function getCurrentUser(): Promise<CurrentUser | null> {
  if (!isSupabaseConfigured()) return null;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  let profile = await getProfileById(supabase, user.id);
  if (!profile) {
    const displayName =
      (user.user_metadata?.display_name as string | undefined) ?? null;
    const { data, error } = await supabase
      .from("profiles")
      .insert({ id: user.id, role_id: "STUDENT", display_name: displayName })
      .select("id, role_id, display_name, avatar_url, locale, created_at, updated_at")
      .single();
    if (error) throw new Error(`Gagal membuat profil: ${error.message}`);
    profile = data as Profile;
  }
  return { user, profile };
}

/** Wajib login; arahkan ke /login bila belum. */
export async function requireUser(): Promise<CurrentUser> {
  const current = await getCurrentUser();
  if (!current) redirect("/login");
  return current;
}

/** Wajib login dengan salah satu peran; peran divalidasi di server. */
export async function requireRole(
  ...roles: UserRole[]
): Promise<CurrentUser> {
  const current = await requireUser();
  if (!roles.includes(current.profile.role_id)) {
    redirect(roleHome(current.profile.role_id));
  }
  return current;
}
