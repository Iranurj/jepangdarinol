# Design System — Nihongo Learning Platform

Modern, premium, minimalis. Mobile-first. Target aksesibilitas **WCAG 2.2 AA**.

## Warna (token di `tailwind.config.ts`)
- **Basis:** putih `#FFFFFF` dan **navy** (900 `#0E1D33` teks utama, 800 `#162C4D` permukaan gelap, 50 `#F0F4FA` latar seksi).
- **Aksen:** biru (accent 600 `#2563EB` untuk tautan & aksi).
- **Hangat (terbatas):** warm 300 `#FCD34D` hanya untuk sorotan kata kunci & penanda penting — bukan warna dominan.
- **Semantik:** success `#2FBF71`, danger `#E5484D`.
- Kontras teks utama di atas putih dan sebaliknya memenuhi AA (≥4.5:1).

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
