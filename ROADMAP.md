# Roadmap Migrasi — dari Space Muse ke situs sendiri

## Tahap 0 — Fondasi (selesai)
- [x] Repo + struktur landing page / dashboard / e-learning
- [x] `data/kurikulum.json` — 57 modul, target kosakata, harga final (149/179/249rb)

## Tahap 1 — Deploy gratis
- [ ] Hubungkan repo ke Cloudflare Pages (build statis, tanpa perintah build)
- [ ] Beli domain di Cloudflare Registrar, pasang sebagai domain kustom Pages
- [ ] PWA: manifest + ikon + service worker (penuh di hosting sendiri)

## Tahap 2 — Porting e-learning (bertahap, Space Muse tetap live selama proses)
- [ ] Kelas kana interaktif (animasi goresan KanjiVG, suara, telusur, kuis)
- [ ] Pelajaran modul (bab, kartu kosakata, kuis per modul) dari data kurikulum
- [ ] Bank soal JLPT N5/N4 + simulasi JFT-Basic (skor /250, lulus 200), sistem XP
- [ ] Halaman Setor Hasil + halaman koreksi pengajar
- [ ] Mode PC / tablet / HP responsif penuh

## Tahap 3 — Akun & pembayaran (setelah income)
- [ ] Login email/Google via Supabase Auth (tier gratis)
- [ ] Login WhatsApp **Pola A** (BUKAN OTP): user kirim kode unik sekali pakai ke nomor WA bisnis → webhook WhatsApp Business API resmi di Cloudflare Worker mencocokkan kode + nomor pengirim → sesi web otomatis masuk
- [ ] Gerbang pembayaran lokal + entitlement paket per akun (N5/N4/Bundel)
- [ ] Gateway tidak resmi dilarang untuk login/pembayaran (risiko nomor diblokir)

## Catatan keputusan
- Harga final: N5 Rp149rb, N4 Rp179rb, bundel Rp249rb.
- Hosting gratis dulu; leverage server setelah ada income.
- Standar konten: goresan acuan Kementerian Pendidikan Jepang (KanjiVG), pedagogi Japan Foundation, contoh selalu aksara + romaji + arti, tanpa garansi lulus.
