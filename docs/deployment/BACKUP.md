# Panduan Backup & Pemulihan

## Yang harus dicadangkan
1. **Database PostgreSQL (Supabase)** — sumber kebenaran: pengguna, progres,
   pembayaran, langganan, konten.
2. **Konfigurasi** — daftar variabel env (nama saja di dokumen; nilai di
   pengelola kata sandi pemilik), pengaturan Auth (redirect URLs, template email).
3. **Kode** — repo GitHub ini (sudah terdistribusi: GitHub + mesin pengembang).
4. **Aset** — file di Supabase Storage (bila mulai dipakai) dan PDF modul di
   `~/workspace/goals/.../files/` (di luar repo).

## Jadwal yang disarankan
| Tahap | Cara | Frekuensi |
|---|---|---|
| Tier gratis Supabase | `pg_dump` manual ke arsip terenkripsi milik pemilik | Mingguan |
| Berbayar/berpengguna aktif | Backup otomatis Supabase (sesuai paket) + `pg_dump` eksternal | Harian |
| Sebelum migrasi/skema besar | Snapshot penuh + catat commit git terakhir | Per kejadian |

Contoh perintah (jalankan dari mesin aman, jangan simpan kredensial di repo):
```bash
pg_dump "$DATABASE_URL" --format=custom --file=jdn-backup-YYYYMMDD.dump
pg_restore --clean --if-exists --dbname="$DATABASE_URL" jdn-backup-YYYYMMDD.dump
```

## Pemulihan (drill)
- Uji restore ke database staging minimal sekali per kuartal; backup yang
  belum pernah diuji restore dianggap belum ada.
- Urutan pemulihan layanan: database → env hosting → deploy ulang dari
  commit git yang tercatat → verifikasi login per peran + satu transaksi uji.

## Retensi
- Simpan 4 backup mingguan terakhir + 1 per bulan selama 6 bulan.
- Backup berisi data pribadi: simpan terenkripsi, akses hanya pemilik.
