/** Konfigurasi situs & fakta program (sumber: kurikulum resmi @jepangdarinol). */
export const site = {
  name: "Jepang dari Nol",
  platformName: "Nihongo Learning Platform",
  handle: "@jepangdarinol",
  tagline: "Belajar bahasa Jepang dari nol sekali, diarahkan sampai siap kerja ke Jepang.",
  description:
    "Kelas kana interaktif berstandar urutan goresan resmi Jepang, modul JLPT N5–N4, simulasi JFT-Basic, dan peta jalur kerja SSW. Pembahasan full Bahasa Indonesia.",
} as const;

/** Harga FINAL (keputusan pemilik, 10 Des 2026) — sekali bayar, bukan langganan. */
export const pricing = [
  { id: "gratis", nama: "Gratis", harga: 0, fitur: ["Fase 0 lengkap (kana, frasa, angka)", "Fase Karir K01–K03", "Kelas kana interaktif", "Latihan contoh"] },
  { id: "n5", nama: "Premium N5", harga: 149_000, fitur: ["Seluruh modul N5 (PDF + interaktif)", "Bank soal penuh + pembahasan", "Simulasi tengah & penuh JLPT N5"] },
  { id: "n4", nama: "Premium N4", harga: 179_000, fitur: ["Seluruh modul N4 (PDF + interaktif)", "Bank soal penuh + pembahasan", "Simulasi penuh JLPT N4"] },
  { id: "bundel", nama: "Bundel N5 + N4", harga: 249_000, fitur: ["Semua Premium N5 dan N4", "Paling hemat untuk target JFT-Basic A2 / SSW"] },
] as const;

export const formatRupiah = (n: number): string =>
  n === 0 ? "Rp0" : "Rp" + n.toLocaleString("id-ID");
