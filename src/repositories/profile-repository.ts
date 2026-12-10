import type { SupabaseClient } from "@supabase/supabase-js";
import type { Profile, UserRole } from "@/types";

/** Akses data tabel profiles. Semua query tunduk pada RLS Supabase. */

export async function getProfileById(
  supabase: SupabaseClient,
  userId: string
): Promise<Profile | null> {
  const { data, error } = await supabase
    .from("profiles")
    .select("id, role_id, display_name, avatar_url, locale, created_at, updated_at")
    .eq("id", userId)
    .maybeSingle();
  if (error) throw new Error(`Gagal membaca profil: ${error.message}`);
  return (data as Profile | null) ?? null;
}

export async function listProfiles(
  supabase: SupabaseClient,
  limit = 100
): Promise<Profile[]> {
  const { data, error } = await supabase
    .from("profiles")
    .select("id, role_id, display_name, avatar_url, locale, created_at, updated_at")
    .order("created_at", { ascending: false })
    .limit(limit);
  if (error) throw new Error(`Gagal membaca daftar pengguna: ${error.message}`);
  return (data as Profile[]) ?? [];
}

export async function updateProfileRole(
  supabase: SupabaseClient,
  userId: string,
  role: UserRole
): Promise<void> {
  const { error } = await supabase
    .from("profiles")
    .update({ role_id: role })
    .eq("id", userId);
  if (error) throw new Error(`Gagal mengubah peran: ${error.message}`);
}

export async function updateDisplayName(
  supabase: SupabaseClient,
  userId: string,
  displayName: string
): Promise<void> {
  const { error } = await supabase
    .from("profiles")
    .update({ display_name: displayName })
    .eq("id", userId);
  if (error) throw new Error(`Gagal mengubah nama: ${error.message}`);
}
