# Dokumentasi REST API — jepangdarinol

Status tiap endpoint ditandai: **HIDUP** (sudah bisa dipakai), **STATIS** (berkas JSON di repo ini), **RENCANA** (dibangun di tahap tertera di `ROADMAP.md`).

## Kesehatan sistem

### GET /data/health.json — STATIS
Status komponen situs: landing, dashboard, e-learning, data kurikulum. Diperbarui tiap rilis. Setelah API hidup, digantikan `GET /api/health` dengan format sama: `{status, waktu, komponen:{...}}`.

## Kurikulum & konten

### GET /data/kurikulum.json — STATIS
Seluruh kurikulum: 57 modul (id, fase, judul, gratis/berbayar, catatan), target kosakata per level, harga final paket.

### GET /api/modul — RENCANA (Tahap 2–3)
Daftar modul + status akses per pengguna. Query: `?fase=N5`. Respons: array modul dengan `akses: gratis|terkunci|penuh`.

### GET /api/modul/:id — RENCANA
Isi pelajaran satu modul (bab, kartu kosakata, kuis). Modul berbayar hanya mengembalikan cuplikan bila pengguna belum punya entitlement.

### GET /api/soal — RENCANA
Bank soal latihan. Query: `?set=n5|n4|jft&mode=latihan|ujian`. Setiap soal: pertanyaan, 4 pilihan, kunci, pembahasan per pilihan (Bahasa Indonesia). Simulasi JFT: skor /250, ambang lulus 200.

## Pengguna & progres

### POST /api/auth/whatsapp — RENCANA (Tahap 3, Pola A — TANPA OTP)
Alur: (1) web meminta kode unik sekali pakai; (2) pengguna mengirim kode itu dari WhatsApp-nya ke nomor WA bisnis; (3) webhook WhatsApp Business API resmi mencocokkan kode + nomor pengirim; (4) sesi web otomatis masuk. Gateway tidak resmi dilarang.

### GET /api/progres — RENCANA
Progres pengguna: XP, level, streak, modul selesai, skor kuis. Memerlukan sesi login.

### POST /api/progres — RENCANA
Simpan progres (modul selesai, hasil kuis, XP). Memerlukan sesi login.

## Setor hasil & koreksi

### POST /api/setoran — RENCANA (Tahap 2–3)
Setor hasil tulisan (foto/teks) atau hasil belajar. Status awal: `menunggu`.

### GET /api/setoran — RENCANA
Daftar setoran pengguna + status (`menunggu|sudah`) + catatan koreksi pengajar.

### PATCH /api/setoran/:id — RENCANA (khusus pengajar)
Isi koreksi + ubah status menjadi `sudah`. Koreksi manual oleh pengajar, bukan otomatis.

## Pembayaran

### POST /api/pembayaran — RENCANA (Tahap 3, setelah income)
Buat transaksi paket (N5 149rb / N4 179rb / bundel 249rb) via gerbang pembayaran lokal; webhook pembayaran mengaktifkan entitlement paket di akun pembeli.
