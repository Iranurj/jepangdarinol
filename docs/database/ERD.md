# ERD & Dokumentasi Relasi Database — Nihongo Learning Platform

Database: PostgreSQL (Supabase). Skema dibuat lewat migrasi di `supabase/migrations/` — tidak ada perubahan manual di produksi.
Semua tabel: primary key UUID (`gen_random_uuid()`), `created_at`, dan `updated_at` (dijaga trigger) kecuali tabel log/transaksi yang dicatat sekali tulis.

## Diagram (ringkas)

```mermaid
erDiagram
  profiles ||--o{ enrollments : "mengikuti"
  profiles ||--o{ lesson_progress : "progres"
  profiles ||--o{ quiz_attempts : "mengerjakan"
  profiles ||--o{ flashcard_reviews : "mengulas"
  profiles ||--o| learning_streaks : "streak & XP"
  profiles ||--o{ user_achievements : "meraih"
  profiles ||--o{ subscriptions : "berlangganan"
  profiles ||--o{ payments : "membayar"
  profiles ||--o| instructors : "menjadi"
  profiles ||--o{ certificates : "menerima"
  roles ||--o{ profiles : "role_id"
  courses ||--o{ course_levels : "memiliki level"
  courses ||--o{ enrollments : "diikuti"
  course_levels ||--o{ modules : "memiliki modul"
  modules ||--o{ lessons : "memiliki pelajaran"
  modules ||--o{ vocabulary : "kosakata"
  modules ||--o{ grammar : "tata bahasa"
  modules ||--o{ listening_materials : "dengar"
  modules ||--o{ reading_materials : "baca"
  modules ||--o{ quizzes : "kuis"
  lessons ||--o{ lesson_resources : "sumber daya"
  quizzes ||--o{ questions : "soal"
  questions ||--o{ answer_options : "pilihan"
  quiz_attempts ||--o{ quiz_answers : "jawaban"
  questions ||--o{ quiz_answers : "dijawab"
  vocabulary ||--o{ flashcards : "menjadi kartu"
  flashcards ||--o{ flashcard_reviews : "diulas"
  achievements ||--o{ user_achievements : "diraih"
  subscription_plans ||--o{ subscriptions : "dipilih"
  subscription_plans ||--o{ payments : "dibayar"
```

## Kelompok tabel

**Identitas & peran** — `roles` (STUDENT/INSTRUCTOR/ADMIN, data referensi), `profiles` (1–1 dengan `auth.users`, membawa `role_id`), `instructors` (profil pengajar tambahan).

**Kurikulum** — `courses` → `course_levels` (FASE0, KARIR, N5, N4 terbit; N3/N2/N1 disiapkan belum terbit) → `modules` (57 modul kurikulum resmi) → `lessons` (+ `lesson_resources`). Konten per keterampilan: `vocabulary`, `kanji`, `grammar`, `listening_materials`, `reading_materials` — terhubung ke modul.

**Penilaian** — `quizzes` → `questions` → `answer_options` (kunci + pembahasan per pilihan Bahasa Indonesia). Percobaan: `quiz_attempts` → `quiz_answers`. Seksi soal mengikuti format resmi: moji_goi, bunpou, dokkai, choukai, kaiwa_hyougen.

**Belajar & gamifikasi** — `enrollments`, `lesson_progress` (satu baris per pengguna×pelajaran), `flashcards` + `flashcard_reviews` (parameter spaced repetition: ease factor, interval, due date), `learning_streaks` (streak, total XP, level), `achievements` + `user_achievements`, `certificates`.

**Monetisasi** — `subscription_plans` (GRATIS/N5/N4/BUNDEL, harga final IDR), `subscriptions` (akses aktif per pengguna), `payments` (transaksi; status hanya berubah lewat verifikasi server/webhook — klien tidak bisa menulis).

**Sistem** — `announcements`, `audit_logs` (hanya-tambah: aktor, aksi, entitas, nilai sebelum/sesudah).

## Keamanan akses (RLS — migrasi 0002)
- Konten terbit: boleh dibaca publik; tulis hanya INSTRUCTOR/ADMIN.
- Data belajar privat: hanya pemiliknya (`user_id = auth.uid()`); ADMIN membaca semua; INSTRUCTOR membaca progres & percobaan kuis siswa.
- `payments` & `subscriptions`: baca milik sendiri; tulis hanya service role (server).
- `audit_logs`: baca ADMIN; tidak ada kebijakan update/delete untuk siapa pun.
- Peran dibaca lewat fungsi `public.current_role()` (SECURITY DEFINER) agar kebijakan tidak rekursif.

## Catatan pengerasan (Phase 4)
Kolom `answer_options.is_correct` saat ini dapat dibaca klien untuk mode latihan (umpan balik langsung). Untuk mode ujian resmi, penilaian dipindah ke fungsi server agar kunci tidak terekspos sebelum jawaban dikirim.
