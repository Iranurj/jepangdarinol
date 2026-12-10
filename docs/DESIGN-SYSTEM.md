# Design System — Nihongo Learning Platform

Modern, premium, minimalis. Mobile-first. Target aksesibilitas **WCAG 2.2 AA**.

## Warna (token di `tailwind.config.ts`)
Palet **identitas program** — keputusan pemilik 10 Des 2026: tampilan platform diselaraskan dengan Space e-learning Muse dan seri TikTok @jepangdarinol (yang dinilai pemilik lebih bagus daripada skema putih-navy generik versi master prompt).
- **Ink** `#181A22` — teks utama & permukaan gelap (token `navy` 800–950).
- **Krem** `#FAF7F2` — latar dasar halaman (token `navy` 50); kartu putih di atasnya.
- **Slate** `#9AA3B2` — teks sekunder/pudar.
- **Kuning stabilo** `#FFD93D` (token `warm`) — hanya untuk sorotan kunci/jebakan & penanda penting, selalu berpasangan teks ink.
- **Indigo** `#4F6BED` (token `accent`) — tautan, aksi, badge level N4.
- **Semantik:** hijau benar `#2FBF71`, merah boss/salah `#E5484D`. Badge level: N5 hijau, N4 indigo, N3/boss merah.
- Nama token lama (navy/accent/warm) dipertahankan sebagai alias nilai agar komponen tidak ditulis ulang.
- Kontras ink di atas krem dan krem di atas ink memenuhi AA (≥4.5:1).

## Tipografi
- Sans sistem (cepat, tanpa unduh font) dengan variabel `--font-sans`.
- Teks Jepang memakai tumpukan font JP (`font-jp`): Hiragana/Katakana/Kanji harus tampil dengan glyph Jepang, bukan Cina.
- Skala: judul halaman 4xl–2xl tebal ekstra; isi 1rem–lg; keterangan sm.

## Komponen & pola
- Pola shadcn/ui (cva + cn di `src/lib/utils/cn.ts`); ikon Lucide.
- Kartu: radius 2xl, border navy-100, bayangan halus.
- Wajib ada: status loading, status kosong (empty state), fokus keyboard terlihat (`:focus-visible` di globals.css).
- Animasi seminimal mungkin; tidak ada animasi dekoratif berat.

## Responsif
- HP: satu kolom, target sentuh ≥44px.
- Tablet: dua kolom.
- PC: lebar maksimum 6xl, grid hingga 4 kolom untuk harga.
- Dark mode: kelas disiapkan (`darkMode: "class"`), tema gelap dibangun sebagai pengembangan berikutnya.

## Bahasa & nada
Bahasa Indonesia natural, bukan frasa template. Contoh Jepang selalu: aksara + romaji + terjemahan Indonesia.
