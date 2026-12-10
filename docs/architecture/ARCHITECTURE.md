# Arsitektur Teknis Final — Nihongo Learning Platform

Keputusan arsitektur Phase 1 (10 Des 2026). Prinsip utama: **biaya awal Rp0, tanpa penulisan ulang saat naik kelas infrastruktur.**

## Ringkasan keputusan

| Lapisan | Pilihan | Alasan |
|---|---|---|
| Frontend | Next.js 15 (App Router) + React 19 + TypeScript strict | Satu basis untuk web + PWA; SSR/SSG untuk SEO landing |
| Styling | Tailwind CSS 3 + design tokens (docs/DESIGN-SYSTEM.md) | Konsisten, siap pola shadcn/ui |
| Backend awal | Supabase (PostgreSQL + Auth + Storage) | Tier gratis nyata, RLS untuk keamanan data per pengguna |
| Lapisan bisnis | `src/services` + `src/repositories` | Logika tidak menempel ke Supabase; migrasi ke NestJS + PostgreSQL tanpa rombak frontend |
| Hosting | Cloudflare Pages (deploy dari GitHub, auto deploy + rollback) | Gratis, deploy atomik (zero downtime), pratinjau per cabang |
| DNS/CDN | Cloudflare | Satu panel dengan Pages |
| Video MVP | YouTube Embed di balik interface `VideoProvider` | Rp0; dapat diganti ke video privat + HLS + signed URL tanpa ubah pemanggil |
| Portabilitas | `output: "standalone"` + Docker (Phase 8) | Bisa pindah ke VPS/Kubernetes saat benchmark membenarkan |
| CI/CD | GitHub Actions (Phase 7–8) | Typecheck + lint + test di setiap PR |

## Perubahan dari rencana sebelumnya
Rencana awal memakai Cloudflare D1 sebagai database. Master prompt pemilik (10 Des 2026) menetapkan **Supabase/PostgreSQL** sebagai backend awal — keputusan ini yang berlaku. D1 tidak dipakai. Cloudflare tetap dipakai untuk DNS/CDN/deploy.

## Peran & keamanan (dirancang sejak Phase 1, dibangun Phase 2–3)
- Role: STUDENT, INSTRUCTOR, ADMIN — divalidasi di backend (RLS + pemeriksaan peran server-side), bukan sekadar UI.
- Service role key hanya di server (variabel tanpa prefix publik); tidak pernah di frontend.
- Semua tabel privat wajib RLS; audit_logs hanya-tambah.

## Skala bertahap (sesuai master prompt §10)
Modular monolith → pooling + job latar + backup → read replica & pemisahan bottleneck → orkestrasi multi-region hanya bila benchmark menuntut. Klaim kapasitas hanya dari hasil load test (100 / 1.000 / 10.000 pengguna serentak), bukan asumsi.

## PWA
Manifest + service worker dipasang di repo ini (hosting sendiri/Cloudflare) — batas runtime Space Muse tidak berlaku di sini. Target: bisa diinstal di HP/tablet/PC, cache aset statis.

## Data kurikulum
`data/kurikulum.json` (57 modul terverifikasi) menjadi sumber seed awal Phase 2 (diimpor ke tabel courses/modules), bukan sumber produksi permanen.
