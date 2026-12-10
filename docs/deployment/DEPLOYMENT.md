# Panduan Deployment — Nihongo Learning Platform

Dokumen PERSIAPAN rilis. Deployment produksi sendiri adalah langkah terpisah
yang menunggu keputusan pemilik (merge `develop` → `main` lebih dulu).

## 1. Variabel lingkungan (wajib diisi di hosting, jangan di repo)

| Variabel | Sifat | Keterangan |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | publik | URL proyek Supabase |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | publik (RLS melindungi data) | anon key Supabase |
| `SUPABASE_SERVICE_ROLE_KEY` | RAHASIA, server saja | menulis payments/subscriptions; jangan pernah diekspos ke browser |
| `NEXT_PUBLIC_APP_URL` | publik | URL produksi, mis. `https://jepangdarinol.com` |
| `PAYMENT_WEBHOOK_SECRET` | RAHASIA, server saja | mengaktifkan webhook HMAC; kosong = webhook nonaktif (501) |

## 2. Persiapan database (sekali, sebelum rilis)
1. Buat proyek Supabase (tier gratis) — atau pakai proyek yang sudah ada.
2. Jalankan migrasi berurutan di SQL Editor / Supabase CLI:
   `20261210000001_schema.sql` → `20261210000002_rls.sql` → `20261210000003_auth_profile_trigger.sql`.
3. Jalankan `supabase/seed.sql` (idempotent) untuk peran, paket, kursus, 57 modul, pencapaian.
4. Jalankan uji RLS (lihat `docs/deployment/TESTING.md`) di database staging dulu.
5. Di Supabase Auth: atur Site URL = `NEXT_PUBLIC_APP_URL`, tambahkan
   `<APP_URL>/auth/callback` ke Redirect URLs.
6. Naikkan satu akun menjadi ADMIN langsung di database:
   `update public.profiles set role_id = 'ADMIN' where id = '<uuid pengguna>';`

## 3. Opsi hosting

### A. Cloudflare Pages (rencana utama, Rp0)
- Hubungkan repo GitHub ini; production branch `main`.
- Next.js di Pages memerlukan adapter: gunakan **OpenNext**
  (`@opennextjs/cloudflare`) atau `@cloudflare/next-on-pages` — tambahkan
  sebagai langkah rilis, lalu uji build pratinjau sebelum produksi.
- Atur semua variabel env di Pages (Production + Preview).
- Domain kustom: tambahkan di Pages → Custom domains; SSL otomatis dari Cloudflare.

### B. Docker / VPS (portabilitas)
- `docker build -t jepangdarinol .` lalu
  `docker run -p 3000:3000 --env-file .env.production jepangdarinol`
  (output standalone sudah dikonfigurasi di `next.config.ts`).
- Taruh di belakang reverse proxy (Caddy/Nginx/Cloudflare Tunnel) untuk HTTPS.

## 4. Domain & SSL
- DNS di Cloudflare; arahkan apex + `www` ke target hosting.
- SSL: mode **Full (strict)** di Cloudflare; di VPS gunakan sertifikat
  Cloudflare Origin atau Let's Encrypt.
- Paksa HTTPS (Always Use HTTPS) dan periksa `/auth/callback` dapat diakses.

## 5. Monitoring & kesehatan
- `data/health.json` diperbarui setiap rilis (status komponen).
- Pantau: error log hosting, kuota Supabase (database, auth users, bandwidth),
  dan status pembayaran pending yang menumpuk di panel admin.

## 6. Checklist rilis (ringkas)
- [ ] Uji RLS lulus di staging (TESTING.md)
- [ ] Migrasi + seed jalan di proyek produksi
- [ ] Env produksi lengkap; tidak ada secret di repo
- [ ] Auth redirect URLs benar; uji daftar → login → dashboard per peran
- [ ] Uji beli paket manual end-to-end (pending → konfirmasi admin → paket aktif)
- [ ] CI hijau di GitHub Actions
- [ ] Merge `develop` → `main` atas persetujuan pemilik
