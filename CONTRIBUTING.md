# Panduan Kontribusi & Aturan Repository — jepangdarinol

Repository ini adalah **satu-satunya sumber kebenaran** proyek Nihongo Learning Platform.
URL: https://github.com/Iranurj/jepangdarinol — jangan membuat repo baru atau memindahkan proyek.

## Branch
- `main` — production/stable. Hanya menerima merge dari `develop` yang sudah lolos pemeriksaan.
- `develop` — pengembangan berjalan.
- `feature/nama-fitur` — satu fitur per branch, dari `develop`.
- `fix/nama-perbaikan` — perbaikan bug, dari `develop` (atau `main` untuk hotfix mendesak).

## Syarat sebelum commit dinyatakan selesai
1. `npm run typecheck` lulus (TypeScript strict).
2. `npm run lint` lulus tanpa error.
3. Test terkait lulus (bila test untuk area itu sudah ada).
4. Dokumentasi diperbarui bila perilaku berubah; entri `CHANGELOG.md` dengan waktu & jenis perubahan.
5. Pesan commit jelas: `fase/fitur: ringkasan perubahan`.

## Larangan keras
- Jangan commit: `.env`/`.env.local`, API key, kata sandi database, payment secret, private key, data pribadi pengguna. Hanya `.env.example` (placeholder kosong) yang boleh masuk repo.
- Jangan force push. Jangan reset/overwrite branch bersama tanpa persetujuan pemilik.
- Jangan menghapus pekerjaan yang sudah ada; pindahkan ke `prototype/` bila digantikan.
- Jangan mengklaim tersimpan di GitHub sebelum push terverifikasi berhasil.

## Alur kerja
1. Periksa struktur folder, branch aktif, dan `git status` sebelum mengubah apa pun.
2. Commit bertahap per langkah yang selesai & terverifikasi.
3. Push hanya setelah pemeriksaan (typecheck/lint/test) hijau.
4. Perubahan besar mengikuti fase di master prompt; satu fase menunggu persetujuan pemilik sebelum lanjut.
