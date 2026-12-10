# Supabase — jepangdarinol

Backend awal platform: PostgreSQL + Auth + Storage, seluruh data privat dilindungi Row Level Security.

## Menyiapkan koneksi (aman)
1. Buat proyek di supabase.com (tier gratis).
2. Salin `.env.example` menjadi `.env.local`, isi `NEXT_PUBLIC_SUPABASE_URL` dan `NEXT_PUBLIC_SUPABASE_ANON_KEY` dari Project Settings → API. **Jangan kirim nilai ini melalui chat** dan jangan commit `.env.local`.
3. `SUPABASE_SERVICE_ROLE_KEY` hanya untuk server (tidak pernah di frontend).

## Isi folder
- `migrations/` — migrasi SQL (Phase 2: skema + RLS + seed dari `data/kurikulum.json`).
- `functions/` — Edge Functions bila diperlukan (webhook, dsb).

Status Phase 1: koneksi disiapkan (klien browser & server di `src/lib/supabase/`), skema belum dibuat — itu pekerjaan Phase 2 setelah persetujuan pemilik.
