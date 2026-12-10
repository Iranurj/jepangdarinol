# Panduan Migrasi Infrastruktur

Arsitektur sengaja dibuat agar platform TIDAK terkunci di satu vendor:
logika bisnis hidup di `src/services` + `src/repositories`, bukan tersebar
di komponen UI. Dokumen ini jalur keluar yang direncanakan sejak Phase 1.

## Jalur 1 — Supabase → PostgreSQL mandiri (skema sama)
1. Provision PostgreSQL 15+ (VPS/managed).
2. Terapkan `supabase/migrations/*.sql` — kecuali bagian yang bergantung pada
   skema `auth` Supabase (trigger `handle_new_user` di migrasi 0003).
3. Ekspor data: `pg_dump` dari Supabase → restore ke PostgreSQL baru.
4. RLS tetap berlaku karena kebijakan memakai `auth.uid()`; sediakan fungsi
   kompatibel atau pindah otorisasi ke lapisan API (Jalur 2).

## Jalur 2 — Backend NestJS + PostgreSQL (target jangka panjang)
1. Bangun API NestJS yang meniru kontrak repository saat ini
   (courses, lessons, progress, quizzes, payments, subscriptions).
2. Autentikasi: ganti Supabase Auth dengan JWT dari API (atau pertahankan
   Supabase Auth hanya sebagai IdP selama transisi).
3. Frontend: ganti implementasi di `src/repositories/*` dari klien Supabase
   menjadi pemanggil HTTP API — pemanggil (services & halaman) tidak berubah.
4. Pembayaran: adapter `PaymentProvider` sudah berbentuk interface; provider
   gerbang nyata didaftarkan tanpa mengubah alur UI/admin.
5. Video: `VideoProvider` memungkinkan pindah dari YouTube embed ke video
   privat + HLS + signed URL tanpa mengubah lesson player.

## Jalur 3 — Hosting frontend
- Output `standalone` + Dockerfile membuat frontend dapat dipindah dari
  Cloudflare Pages ke VPS/Kubernetes kapan pun benchmark membenarkannya
  (lihat ARCHITECTURE.md — jangan mendahului kebutuhan).

## Prinsip
- Migrasi bertahap per lapisan: database → auth → API → hosting.
- Setiap langkah migrasi: uji di staging, catat di CHANGELOG, siapkan rollback
  (commit git + backup database terakhir).
