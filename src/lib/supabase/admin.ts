import { createClient as createSupabaseClient } from "@supabase/supabase-js";

/**
 * Klien service role — HANYA untuk server (server actions / route handlers).
 * Melewati RLS, dipakai untuk operasi yang memang dilarang untuk klien
 * biasa oleh desain Phase 2 (menulis payments & subscriptions).
 *
 * WAJIB: panggil hanya setelah identitas & peran pemanggil diverifikasi
 * memakai sesi pengguna (getCurrentUser/requireRole). Jangan pernah
 * mengimpor berkas ini dari komponen klien.
 */
export function createAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceRoleKey) {
    throw new Error(
      "Klien admin belum dikonfigurasi: isi SUPABASE_SERVICE_ROLE_KEY di env server (lihat .env.example)."
    );
  }
  return createSupabaseClient(url, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

export function isAdminClientConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY
  );
}
