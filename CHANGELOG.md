# Log Perubahan — jepangdarinol

Semua perubahan tercatat di sini dengan waktu (WIB), jenis (DITAMBAH / DIUBAH / DIPERBAIKI / DIHAPUS), dan ringkasannya. Riwayat teknis lengkap per file ada di riwayat commit git; log ini versi yang bisa dibaca manusia. Kembali ke versi sebelumnya: `git revert` atau checkout tag rilis yang diinginkan (lihat bagian Rilis).

## 2026-12-10

### ±16.20 WIB — Desain ulang merah-putih gaya Jepang + fitur mockup dibangun nyata (branch feature/landing-desain-baru) — BELUM rilis
- DIUBAH: halaman utama mengikuti mockup pemilik (hero Fuji+sakura+pagoda, kartu perjalanan belajar, kartu level pastel N5–N1 dengan lencana "Tahap Berikutnya" untuk N3–N1, metode 4 kartu + 3 jalur nyata, pita keunggulan Fuji malam, harga 4 paket dari konfigurasi, FAQ akordeon + kartu torii, pola mobile: hamburger, kartu level geser horizontal, banner CTA torii). Header/footer publik baru; favicon diganti merah-putih (kotak merah #E63946, 日 putih) semua ukuran.
- DIUBAH: halaman masuk/daftar menjadi split dua kolom gaya mockup (mobile: hero + lembar formulir membulat); ikon input + tombol mata kata sandi; strip Belajar Fleksibel · Aman & Terpercaya · Untuk Masa Depanmu. Logika RHF/Zod/server action tidak berubah.
- DITAMBAH (fitur nyata, migrasi `20261210000004_features.sql` + RLS owner-only): **Sertifikat per level** — terbit otomatis via service role saat semua pelajaran terbit dalam satu level tuntas, tercatat di audit_logs, halaman daftar + detail siap cetak/unduh PDF (print stylesheet), menu Sertifikat; **Bookmark** — tabel `user_bookmarks`, tombol Simpan toggle di pelajaran, halaman Tersimpan; **Notifikasi** — tabel `announcement_reads`, lonceng header siswa dengan badge belum-dibaca nyata dari `announcements`; **Pencarian** — `/student/search` (judul modul, kosakata JP/romaji/arti, kanji, grammar; ilike, dikelompokkan); **Login sosial** — tombol Google/GitHub Supabase OAuth → `/auth/callback`, error provider-belum-aktif ditampilkan jujur, langkah aktivasi pemilik di `docs/deployment/AUTH-PROVIDERS.md`; **Ingat Saya fungsional** — tanpa centang, cookie penanda sesi membuat middleware mencabut masa berlaku cookie auth (sesi berakhir saat browser ditutup; batas pemulihan sesi browser didokumentasikan).
- DIUBAH: area siswa bergaya mockup — sidebar navy + ilustrasi torii (desktop) / navigasi bawah 5 item (mobile); dashboard: banner sambutan karakter sakura (gambar dibuat), Pelajaran Saat Ini dari data nyata, cincin progres, streak, langkah berikutnya, ubin fitur pastel, kartu upgrade hanya untuk pengguna gratis; halaman pelajaran: hero video asli/banner gambar, tab Materi/Latihan/Ringkasan sesuai konten nyata, kartu "Yang akan kamu pelajari" dari data modul.
- DITAMBAH: gambar `public/images/hero-fuji.jpg`, `fuji-malam.jpg`, `torii.jpg`, `karakter-sakura.png` (dibuat dengan tool media); uji unit baru (sertifikat + cookie sesi); skenario RLS `tests/rls/03_feature_tables.sql`.
- STATUS: belum rilis — pemilik memeriksa via tunnel dulu; migrasi 0004 belum diterapkan ke Supabase live.

### ±14.47 WIB — RILIS: adapter Cloudflare Pages (branch feature/release-cloudflare)
- DITAMBAH: `@cloudflare/next-on-pages` 1.13.16 (devDependency) + script `pages:build`; build adapter terverifikasi lokal — worker ter-generate di `.vercel/output/static/_worker.js`, semua route terkonversi, ikon ter-prerender.
- DITAMBAH: `wrangler.toml` (compatibility_date 2024-11-01, flag `nodejs_compat`, output `.vercel/output/static`).
- DIUBAH: verifikasi HMAC webhook diganti dari node:crypto ke **WebCrypto** (jalan di Node & edge; test diperbarui async, 45/45 lulus); runtime `edge` dinyatakan di layout akar + 2 route handler; `next.config.ts` output standalone hanya bila `NEXT_OUTPUT=standalone` (Docker menyetel env itu di Dockerfile).

### ±14.26 WIB — Desain diselaraskan ke identitas Space (branch fix/desain-palete-space)
- DIUBAH: palet platform diganti dari skema putih-navy generik ke **palet identitas program** yang dipakai Space e-learning & seri TikTok (dinilai pemilik lebih bagus): ink #181A22, krem #FAF7F2 (kini latar dasar halaman), slate #9AA3B2, kuning stabilo #FFD93D, indigo N4 #4F6BED, hijau benar #2FBF71, merah #E5484D. Nama token lama dipertahankan sebagai alias nilai — tidak ada komponen ditulis ulang.
- DIUBAH: `docs/DESIGN-SYSTEM.md` mengikuti palet baru; `src/app/globals.css` latar body krem.

### ±14.20 WIB — PHASE 8: persiapan deploy (branch feature/phase-8-deployment) — BUKAN rilis
- DITAMBAH: `Dockerfile` (multi-stage, output standalone) + `.dockerignore`; CI GitHub Actions (`.github/workflows/ci.yml`: install, typecheck, lint, test, build).
- DITAMBAH: `docs/deployment/DEPLOYMENT.md` (variabel env, persiapan database & auth, Cloudflare Pages/Docker, domain & SSL, checklist rilis), `BACKUP.md` (jadwal & drill restore), `MIGRATION.md` (jalur keluar Supabase → PostgreSQL mandiri/NestJS).
- DIUBAH: `README.md` ditulis ulang untuk platform Next.js; `data/health.json` diperbarui ke status Phase 1–8 selesai, menunggu persetujuan rilis.
- STATUS: produksi TIDAK diubah — tidak ada deploy dan `main` tidak disentuh. Langkah rilis berikutnya milik pemilik: uji RLS di staging → isi env → merge develop → main.

### ±14.15 WIB — PHASE 7: testing (branch feature/phase-7-testing)
- DITAMBAH: Vitest + 45 uji unit (9 berkas) untuk logika murni: cn, formatRupiah + kunci harga final, SM-2 flashcard, XP/streak, skema Zod auth, adapter pembayaran manual + verifikasi HMAC webhook, penilaian kuis, ekstraksi ID YouTube, gerbang premium.
- TERVERIFIKASI: `npm run typecheck` lulus, `npm run lint` lulus, `npm run test` 45/45 lulus, `npm run build` sukses (semua rute; First Load JS ±103–134 kB). Satu error tipe awal di berkas uji pembayaran diperbaiki.
- DITAMBAH: `docs/deployment/TESTING.md` — catatan hasil jujur termasuk yang BELUM teruji: uji RLS lokal belum dieksekusi (tidak ada PostgreSQL di lingkungan ini) dan uji runtime Supabase live belum dilakukan (kunci tidak tersedia).

### ±14.06 WIB — PHASE 6: monetization (branch feature/phase-6-monetization)
- DITAMBAH: halaman `/pricing` membaca `subscription_plans` dari database (fallback daftar harga resmi dari konfigurasi bila backend belum terhubung; tombol beli hanya aktif bila data dari database).
- DITAMBAH: adapter pembayaran `src/modules/payments/provider.ts` — interface `PaymentProvider` + `ManualPaymentProvider` (membuat pembayaran berstatus pending + kode referensi + instruksi transfer). Aturan keras: status paid hanya dari konfirmasi admin terverifikasi atau webhook bertanda tangan valid.
- DITAMBAH: gerbang premium server-side `src/services/subscription-service.ts` — paket N5 membuka level N5, N4 membuka N4, BUNDEL membuka keduanya; diterapkan di halaman modul & pelajaran menggantikan cek is_free sederhana.
- DITAMBAH: route webhook `POST /api/payments/webhook` — verifikasi HMAC-SHA256 (`src/modules/payments/webhook.ts`), idempotent, memproses event paid lewat klien service role. Belum ada provider nyata terhubung; endpoint menjawab 501 sampai `PAYMENT_WEBHOOK_SECRET` diisi (langkah rilis).
- DITAMBAH: `PAYMENT_WEBHOOK_SECRET` di .env.example; navigasi landing menambah tautan Katalog, Harga, Masuk.

### ±14.06 WIB — PHASE 5: dashboard & CMS (branch feature/phase-5-dashboards)
- DITAMBAH: dashboard siswa penuh — kartu XP/level/streak, progres per fase (progress bar aksesibel), pencapaian, kursus diikuti, paket aktif; halaman Langganan Saya (paket aktif, daftar paket, riwayat transaksi).
- DITAMBAH: dashboard pengajar — ringkasan hitungan, kelola konten (buat kursus/modul/pelajaran sebagai draft + tombol terbit/draft), pembuat kuis dasar (buat kuis + tambah soal 4 pilihan dengan pembahasan per pilihan), tabel progres siswa.
- DITAMBAH: panel admin — overview (pengguna, pembayaran menunggu, langganan aktif, pendapatan tercatat status paid, modul terbit), kelola pengguna + ubah peran, pembayaran + konfirmasi/tolak manual, konten terbit/draft (kursus/level/modul), pengumuman.
- DITAMBAH: `src/lib/supabase/admin.ts` (klien service role khusus server) karena RLS Phase 2 melarang klien biasa menulis payments/subscriptions — konfirmasi pembayaran admin diverifikasi perannya dulu lewat sesi, lalu menulis lewat klien admin; semua aksi penting dicatat `audit_logs` via `src/services/audit-service.ts`.
- DITAMBAH: skema validasi CMS `src/lib/validation/content.ts`, repository langganan & dashboard.

### ±14.06 WIB — PHASE 4: learning core (branch feature/phase-4-learning)
- DITAMBAH: katalog kursus publik + detail kursus (level → 57 modul, lencana gratis/premium, tombol enrollment) membaca Supabase lewat `src/repositories/course-repository.ts`; empty state jujur bila env kosong.
- DITAMBAH: halaman modul siswa (pelajaran + status selesai, tabel kosakata aksara/kana/romaji/arti, kartu tata bahasa dengan contoh lengkap, daftar kuis) dan lesson player (video lewat interface `VideoProvider` di `src/modules/lessons/video-provider.ts` — YouTube embed, teks, materi pendukung, tombol tandai selesai).
- DITAMBAH: progres nyata — `lesson_progress` + XP/streak lewat logika murni `src/modules/progress/xp.ts` dan `src/services/progress-service.ts`; enrollment tersimpan di `enrollments`.
- DITAMBAH: pemain kuis mode latihan (`src/modules/quizzes/`) — 4 opsi, pembahasan Bahasa Indonesia per pilihan setelah menjawab, skor dihitung ulang di server, tersimpan sebagai `quiz_attempts` + `quiz_answers`.
- DITAMBAH: flashcards + review SRS algoritma SM-2 murni (`src/modules/flashcards/srs.ts`), jadwal tersimpan di `flashcard_reviews`.
- STATUS: gerbang premium saat ini memakai is_free/is_preview + level premium; pemeriksaan langganan aktif server-side menyusul di Phase 6.

### ±14.05 WIB — PHASE 3: authentication (branch feature/phase-3-auth)
- DITAMBAH: migrasi `20261210000003_auth_profile_trigger.sql` — fungsi + trigger `handle_new_user` membuat baris `profiles` otomatis saat user mendaftar (role default STUDENT, nama dari metadata pendaftaran).
- DITAMBAH: halaman register/login/lupa kata sandi/atur ulang kata sandi di route group `(auth)` dengan React Hook Form + Zod (`src/lib/validation/auth.ts`), server actions di `src/modules/auth/actions.ts` memakai Supabase Auth, route `auth/callback` untuk tautan email.
- DITAMBAH: `src/middleware.ts` — penyegar sesi Supabase + perlindungan rute per peran (student/instructor/admin) divalidasi server-side dari tabel `profiles`; `src/services/auth-service.ts` (`getCurrentUser`, `requireUser`, `requireRole`) dan `src/repositories/profile-repository.ts`.
- DITAMBAH: halaman awal per peran (kerangka dashboard, diperluas di Phase 5) + tombol keluar.
- DIUBAH: script `lint` di package.json dari `next lint` (usang) menjadi `eslint .`; empty state jujur bila env Supabase kosong (tidak ada data palsu).
- STATUS: menunggu penggabungan ke develop setelah typecheck + lint lulus.

### ±13.55 WIB — PHASE 2: database (branch feature/phase-2-database)
- DITAMBAH: `docs/database/ERD.md` — ERD (mermaid) + dokumentasi relasi 31 tabel + aturan RLS + catatan pengerasan mode ujian.
- DITAMBAH: `supabase/migrations/20261210000001_schema.sql` — 31 tabel (identitas/peran, kurikulum, konten keterampilan, penilaian, belajar/gamifikasi, monetisasi, sistem) lengkap dengan FK, index, constraint, trigger updated_at.
- DITAMBAH: `supabase/migrations/20261210000002_rls.sql` — RLS semua tabel: konten terbit publik, data belajar hanya pemilik, payments/subscriptions tulis-hanya-server, audit_logs hanya-tambah dibaca admin, fungsi current_role()/is_admin()/is_staff() anti-rekursi.
- DITAMBAH: `scripts/generate_seed.py` + `supabase/seed.sql` — seed deterministik idempotent: 3 peran, 4 paket harga final, 1 kursus, 7 level (N3–N1 belum terbit), 57 modul kurikulum, 5 pencapaian.
- DITAMBAH: `tests/rls/` — rintisan skema auth lokal + 6 uji akses RLS (anon, isolasi antar-siswa, larangan tulis pembayaran, larangan naik role sendiri, audit log admin-only).
- STATUS: validasi lokal PostgreSQL sedang disiapkan; penerapan ke proyek Supabase pemilik dilakukan setelah uji lokal lulus.

### ±13.42 WIB — PHASE 1 master prompt: fondasi Next.js + Supabase (branch feature/phase-1-foundation)
- DIUBAH: stack platform ditetapkan ulang oleh master prompt pemilik — Next.js 15 + React 19 + TypeScript strict + Tailwind + Supabase (PostgreSQL/Auth/Storage); Cloudflare untuk DNS/CDN/deploy Pages. Rencana D1 digantikan Supabase (tercatat di docs/architecture/ARCHITECTURE.md).
- DITAMBAH: scaffold proyek (src/ modular per domain, supabase/, tests/, docs/), design system (docs/DESIGN-SYSTEM.md), landing page awal (src/app/(public)/page.tsx), klien Supabase browser+server aman (tanpa secret di frontend), .env.example, CONTRIBUTING.md (aturan repo wajib pemilik: branch main/develop/feature/fix, larangan secret, syarat typecheck+lint+test).
- DIPINDAH: fondasi statis sebelumnya utuh ke prototype/ (tidak dihapus).
- TERVERIFIKASI: npm install selesai; `npm run typecheck` lulus; `npm run lint` lulus tanpa error (setelah perbaikan tipe cookie Supabase SSR + konfigurasi ESLint flat).

### ±13.28 WIB — Push pertama berhasil + sistem kontrol (permintaan pemilik)
- TERKIRIM: dua commit fondasi masuk ke GitHub (branch `main`) — repo hidup, siap disambungkan ke Cloudflare Pages (auto deploy).
- DITAMBAH: `docs/KONTROL.md` — desain sistem kontrol: panel konten (perubahan via database = zero downtime), deploy atomik + rollback, tracking & audit log, modul keuangan (pendapatan, biaya layanan, gross profit), manajemen akun pelanggan, pemetaan standar ISO 27001/9001/20000/25010.
- DITAMBAH: `admin/index.html` — kerangka panel kontrol pemilik.

### 13.24 WIB — Sistem pencatatan & transparansi (permintaan pemilik)
- DITAMBAH: `CHANGELOG.md` ini — semua perubahan wajib dicatat dengan waktu dan jenisnya.
- DITAMBAH: `docs/API.md` — dokumentasi REST API (endpoint yang sudah hidup + yang direncanakan).
- DITAMBAH: `data/health.json` — status kesehatan komponen situs (landing, dashboard, e-learning, data kurikulum) diperbarui tiap rilis.
- DIUBAH: `ROADMAP.md` — ditambah kewajiban: health status, dokumentasi API, histori data, rollback, dan log perubahan di semua tahap.

### ±13.19 WIB — Fondasi proyek
- DITAMBAH: `index.html` landing page (3 jalur belajar, target kosakata, harga final).
- DITAMBAH: `dashboard/index.html` kerangka dashboard pembelajar.
- DITAMBAH: `elearning/index.html` daftar modul dari data kurikulum.
- DITAMBAH: `data/kurikulum.json` — 57 modul (11 gratis, 46 premium, 4 cadangan), target kosakata, harga final N5 149rb / N4 179rb / bundel 249rb.
- DITAMBAH: `assets/style.css` palet resmi program; `README.md`; `ROADMAP.md`.

## Rilis
- (belum ada tag rilis — rilis pertama ditandai setelah deploy Cloudflare Pages aktif)
