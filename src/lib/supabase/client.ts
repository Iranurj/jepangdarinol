import { createBrowserClient } from "@supabase/ssr";

/**
 * Klien Supabase untuk komponen browser.
 * Hanya memakai URL + anon key publik; data privat dilindungi Row Level Security.
 */
export function createClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anonKey) {
    throw new Error(
      "Supabase belum dikonfigurasi: isi NEXT_PUBLIC_SUPABASE_URL dan NEXT_PUBLIC_SUPABASE_ANON_KEY di .env.local (lihat .env.example)."
    );
  }
  return createBrowserClient(url, anonKey);
}
