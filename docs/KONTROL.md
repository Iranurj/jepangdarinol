# Sistem Kontrol — jepangdarinol

Panel kontrol pemilik untuk konten, perubahan, keuangan, dan akun pelanggan. Dirancang mengacu standar ISO (aligned, bukan sertifikasi resmi — sertifikasi via auditor adalah tahap berbayar terpisah).

## 1. Halaman Kontrol Konten (Admin)
- Kelola modul, soal, harga paket, pengumuman, dan status terbit dari panel admin — perubahan konten tersimpan ke database (D1), **bukan** mengubah kode.
- Akibatnya: perubahan konten berlaku seketika tanpa deploy ulang = **zero downtime** untuk konten.
- Setiap perubahan wajib: siapa, kapan (WIB), field apa, nilai sebelum → sesudah (audit log, hanya-tambah, tidak bisa diedit).

## 2. Zero Downtime untuk perubahan kode
- Cloudflare Pages: deploy bersifat atomik (versi baru menggantikan lama dalam satu perpindahan), URL pratinjau per cabang untuk uji sebelum produksi.
- Rollback: satu klik di dashboard Pages ke deploy sebelumnya, atau `git revert` untuk kembali ke versi kode mana pun.
- Aturan rilis (ISO 9001 — manajemen mutu): tidak ada perubahan produksi tanpa (a) entri CHANGELOG, (b) uji di pratinjau, (c) health.json diperbarui.

## 3. Tracking system
- **Audit log** semua aksi admin & koreksi setoran (append-only).
- **Tracking belajar**: progres, XP, skor, setoran per akun.
- **Tracking konten**: versi kurikulum di `data/kurikulum.json` + riwayat git; setiap rilis konten diberi nomor versi.

## 4. Keuangan (gross profit & biaya layanan)
Modul keuangan mencatat per transaksi dan merangkum per bulan:
- **Pendapatan**: penjualan paket (N5 149rb / N4 179rb / bundel 249rb) per akun pembeli.
- **Biaya layanan langsung**: domain, biaya per pesan WhatsApp Business API, biaya gerbang pembayaran (%), biaya hosting berbayar bila naik kelas.
- **Gross profit** = pendapatan − biaya layanan langsung. Ditampilkan per bulan dan per paket.
- Biaya operasional lain (di luar layanan) dicatat terpisah agar gross profit tidak tercampur.

## 5. Manajemen akun pelanggan
- Daftar akun: nama, kontak (WA), paket & masa akses, status pembayaran, progres belajar, status koreksi setoran terakhir.
- Aksi: aktif/nonaktifkan akses, ubah entitlement paket, catat pembayaran manual.
- Data pribadi minimal & akses berbasis peran (ISO/IEC 27001): hanya pemilik = admin penuh; pengajar = koreksi saja; tidak ada peran lain di tahap awal.

## 6. Pemetaan standar ISO (acuan desain)
| Standar | Diterapkan sebagai |
|---|---|
| ISO/IEC 27001 (keamanan informasi) | kontrol akses berbasis peran, audit log, backup berkala D1, kredensial hanya di Secure Vault/variabel rahasia |
| ISO 9001 (manajemen mutu) | SOP perubahan & rilis, checklist uji pratinjau, CHANGELOG wajib bertanda waktu |
| ISO/IEC 20000 (manajemen layanan TI) | pencatatan insiden & perubahan (change log), rollback terencana, health status |
| ISO/IEC 25010 (kualitas perangkat lunak) | kriteria rilis: fungsional, responsif 3 mode (PC/tablet/HP), keandalan deploy atomik |

## 7. Status pembangunan
- Dokumen ini + kerangka `admin/index.html`: selesai (fondasi).
- Panel aktif penuh (login admin, D1, audit log berjalan): Tahap 3 bersamaan dengan akun & pembayaran.
