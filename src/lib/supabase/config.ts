/**
 * Pemeriksaan konfigurasi Supabase tanpa melempar error.
 * Dipakai halaman/action untuk menampilkan empty state yang jujur
 * bila variabel env belum diisi (belum ada proyek Supabase terhubung).
 */
export function isSupabaseConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );
}

export const SUPABASE_NOT_CONFIGURED_MESSAGE =
  "Backend Supabase belum dikonfigurasi di lingkungan ini. Isi NEXT_PUBLIC_SUPABASE_URL dan NEXT_PUBLIC_SUPABASE_ANON_KEY (lihat .env.example) untuk mengaktifkan fitur ini.";
