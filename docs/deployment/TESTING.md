# Hasil Pengujian — Nihongo Learning Platform

Dokumen ini mencatat hasil pemeriksaan yang BENAR-BENAR dijalankan, per tanggal.
Tidak ada hasil yang dikarang: pengujian yang belum bisa dijalankan ditulis apa adanya.

## 10 Des 2026 — Phase 7 (branch feature/phase-7-testing)

| Pemeriksaan | Perintah | Hasil |
|---|---|---|
| TypeScript strict | `npm run typecheck` | ✅ Lulus, tanpa error |
| Lint | `npm run lint` (`eslint .`) | ✅ Lulus, tanpa error/warning |
| Uji unit (Vitest 5.1.2) | `npm run test` | ✅ 45/45 lulus, 9 berkas |
| Build produksi | `npm run build` | ✅ Sukses; semua rute terkompilasi; First Load JS ±103–134 kB |

### Cakupan uji unit (tests/unit/)
- `cn` — penggabungan kelas Tailwind.
- `format-rupiah` — format Rupiah + kunci harga final (0 / 149rb / 179rb / 249rb).
- `srs` — algoritma SM-2 flashcard (interval 1 → 6 → ×ease, reset bila grade < 3, ease minimum 1.3).
- `xp` — streak & level (hari sama/kemarin/jeda, 200 XP per level).
- `auth-schema` — skema Zod register/login/lupa sandi (valid & invalid).
- `payments` — ManualPaymentProvider (status pending, jumlah dari paket, kode referensi, instruksi), verifikasi HMAC-SHA256 webhook (benar/salah/kosong), parser event webhook.
- `scoring` — penilaian kuis termasuk skala skor (mis. 250 ala JFT) dan ambang lulus.
- `video-provider` — ekstraksi ID YouTube dari berbagai bentuk URL.
- `subscription-gate` — gerbang premium per level (N5/N4/BUNDEL).

### Yang BELUM teruji (jujur)
- **Uji RLS lokal (`tests/rls/`)**: BELUM DIEKSEKUSI. Lingkungan build ini tidak memiliki
  PostgreSQL lokal (tidak ada `psql`/`postgres`/Docker), sehingga migrasi 0001–0003 dan
  6 skenario uji akses di `tests/rls/01_access_tests.sql` belum pernah dijalankan di mana pun.
  Jalankan sebelum rilis: sediakan PostgreSQL 15+, buat database uji, lalu jalankan berurutan
  `tests/rls/00_stub_auth.sql` → migrasi 0001 → 0002 → 0003 (stub auth tidak dibutuhkan untuk 0003;
  sesuaikan) → `supabase/seed.sql` → `tests/rls/01_access_tests.sql` (harus berakhir `RLS-TESTS-OK`).
  Di Supabase asli, skema `auth` disediakan platform — JANGAN jalankan `00_stub_auth.sql` di sana.
- **Uji runtime terhadap Supabase live**: belum dilakukan (kunci proyek tidak tersedia di
  lingkungan ini). Alur auth, RLS, dan pembayaran manual harus diuji di proyek Supabase
  staging sebelum rilis produksi.
- **E2E / aksesibilitas otomatis / load test**: belum dibuat. Folder `tests/e2e` dan
  `tests/load` masih kosong; klaim kapasitas hanya boleh dibuat setelah load test nyata
  (lihat ARCHITECTURE.md).

## Cara menjalankan ulang
```bash
npm install
npm run typecheck
npm run lint
npm run test
npm run build
```
