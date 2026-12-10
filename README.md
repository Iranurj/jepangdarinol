# jepangdarinol — Nihongo Learning Platform

Platform e-learning bahasa Jepang **Jepang dari Nol** (@jepangdarinol):
belajar dari nol sekali sampai siap kerja ke Jepang (SSW / JFT-Basic A2 / JLPT N5–N4).
Dibangun bertahap Phase 1–8 (fondasi → database → auth → learning core →
dashboard → monetisasi → testing → persiapan deploy). **Belum dirilis ke
produksi** — rilis adalah langkah terpisah atas persetujuan pemilik.

## Teknologi
- Next.js 15 (App Router) + React 19 + TypeScript strict + Tailwind CSS
- Supabase (PostgreSQL + Auth + Storage) dengan Row Level Security
- Cloudflare (DNS/CDN/Pages) untuk deployment; Docker untuk portabilitas
- Vitest untuk uji unit; GitHub Actions untuk CI

## Menjalankan lokal
```bash
npm install
cp .env.example .env.local   # isi kredensial Supabase milikmu sendiri
npm run dev                  # http://localhost:3000
```

Pemeriksaan kualitas (wajib hijau sebelum commit):
```bash
npm run typecheck
npm run lint
npm run test
npm run build
```

## Struktur
| Bagian | Isi |
|---|---|
| `src/app/` | Rute: publik (landing, katalog, pricing), `(auth)`, `student`, `instructor`, `admin`, `api` |
| `src/modules/` | Domain: auth, courses, lessons, quizzes, flashcards, progress, payments, instructor, admin |
| `src/services/` | Logika bisnis (auth, progres/XP, langganan, audit) |
| `src/repositories/` | Akses data Supabase per domain |
| `supabase/` | Migrasi SQL (skema 31 tabel, RLS, trigger profil), `seed.sql` |
| `data/kurikulum.json` | Sumber kurikulum resmi: 57 modul (Fase 0, Karir, N5, N4) + harga final |
| `docs/` | Arsitektur, database/ERD, deployment (deploy, backup, migrasi, testing), kontrol |
| `tests/` | Uji unit (Vitest) + skenario uji RLS SQL |
| `prototype/` | Fondasi situs statis awal (dipertahankan sebagai arsip) |

## Harga final (sekali bayar)
N5 Rp149.000 · N4 Rp179.000 · Bundel Rp249.000 · Gratis: Fase 0 + Karir K01–K03.

## Prinsip program
- Standar urutan goresan kana: panduan Kementerian Pendidikan Jepang (acuan data KanjiVG).
- Pedagogi: Japan Foundation (Irodori/Marugoto, JF Standard).
- Setiap contoh: aksara Jepang + romaji + terjemahan Indonesia; pembahasan soal per pilihan.
- Tanpa klaim garansi lulus. Pembayaran tidak pernah dianggap berhasil sebelum verifikasi server/admin.

Aturan kontribusi & branch: lihat `CONTRIBUTING.md`. Riwayat perubahan: `CHANGELOG.md`.
Panduan rilis: `docs/deployment/DEPLOYMENT.md`.
