import Link from "next/link";
import { site, pricing, formatRupiah } from "@/config/site";

const jalur = [
  {
    nama: "Jalur Sprint — 6 jam/hari",
    isi: "4 sesi × 90 menit, tiap sesi dipecah blok fokus ±25 menit + jeda. Fase 0 ±1 minggu, N5 tuntas ±2 bulan. Untuk calon pekerja SSW / JFT-Basic.",
  },
  {
    nama: "Jalur Sambilan — 2 jam/hari",
    isi: "2 sesi × 60 menit (2 blok fokus + jeda). Satu modul per minggu: Fase 0 ±4 minggu, N5 tuntas 6 bulan.",
  },
  {
    nama: "Edisi Malas tapi Pintar",
    isi: "Satu blok 15–25 menit per hari, mulai dari akarnya: kana → 100 kata terlaris → pola kalimat inti. Fase 0 ±6–8 minggu. Yang dijual konsistensi, bukan kecepatan.",
  },
];

const kurikulum = [
  { fase: "Fase 0 — Dasar Sekali", isi: "Hiragana, katakana, salam & frasa bertahan hidup, angka & perkenalan diri.", label: "GRATIS", warna: "bg-success text-white" },
  { fase: "Fase Karir", isi: "Peta jalur kerja resmi ke Jepang: SSW (16 bidang), Gijinkoku, biaya nyata, verifikasi anti-penipuan.", label: "SEBAGIAN GRATIS", warna: "bg-accent-600 text-white" },
  { fase: "JLPT N5", isi: "24 modul, ±900 kata kumulatif, simulasi tengah & simulasi penuh dengan pembahasan Bahasa Indonesia.", label: "PREMIUM", warna: "bg-navy-800 text-white" },
  { fase: "JLPT N4", isi: "20 modul inti + 4 bonus, kumulatif ±2.400 kata termasuk kosakata kerja SSW. Setara JFT-Basic A2.", label: "PREMIUM", warna: "bg-navy-800 text-white" },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen">
      <header className="border-b border-navy-100 bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-4 px-5 py-4">
          <span className="text-lg font-extrabold text-navy-900">
            🇯🇵 {site.name}
          </span>
          <nav aria-label="Utama" className="ml-auto flex gap-5 text-sm font-medium text-navy-700">
            <Link href="/courses" className="hover:text-accent-600">Katalog Kursus</Link>
            <Link href="#kurikulum" className="hover:text-accent-600">Kurikulum</Link>
            <Link href="#jalur" className="hover:text-accent-600">Jalur Belajar</Link>
            <Link href="/pricing" className="hover:text-accent-600">Harga</Link>
            <Link href="/login" className="hover:text-accent-600">Masuk</Link>
          </nav>
        </div>
      </header>

      <main>
        <section className="bg-navy-50">
          <div className="mx-auto max-w-6xl px-5 py-16">
            <h1 className="max-w-3xl text-4xl font-extrabold leading-tight text-navy-900">
              Belajar bahasa Jepang <span className="bg-warm-300 px-2 rounded">dari nol sekali</span>,
              diarahkan sampai siap kerja ke Jepang.
            </h1>
            <p className="mt-5 max-w-2xl text-lg text-navy-700">{site.description}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="#harga" className="rounded-xl bg-navy-800 px-6 py-3 font-bold text-white hover:bg-navy-700">
                Mulai Belajar Gratis
              </Link>
              <Link href="#kurikulum" className="rounded-xl border-2 border-navy-800 px-6 py-3 font-bold text-navy-800 hover:bg-navy-100">
                Lihat Kurikulum
              </Link>
            </div>
            <p className="mt-6 text-sm text-navy-600">
              Standar goresan kana: panduan Kementerian Pendidikan Jepang (acuan KanjiVG) · Pedagogi: Japan Foundation (Irodori/Marugoto) · Setiap contoh: <span className="font-jp">aksara</span> + romaji + arti.
            </p>
          </div>
        </section>

        <section id="jalur" className="mx-auto max-w-6xl px-5 py-14">
          <h2 className="text-2xl font-extrabold text-navy-900">Pilih jalurmu</h2>
          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {jalur.map((j) => (
              <article key={j.nama} className="rounded-2xl border border-navy-100 bg-white p-6 shadow-sm">
                <h3 className="font-bold text-navy-900">{j.nama}</h3>
                <p className="mt-2 text-navy-700">{j.isi}</p>
              </article>
            ))}
          </div>
        </section>

        <section id="kurikulum" className="bg-navy-50">
          <div className="mx-auto max-w-6xl px-5 py-14">
            <h2 className="text-2xl font-extrabold text-navy-900">Kurikulum 57 modul</h2>
            <div className="mt-6 grid gap-4 md:grid-cols-2">
              {kurikulum.map((k) => (
                <article key={k.fase} className="rounded-2xl border border-navy-100 bg-white p-6 shadow-sm">
                  <div className="flex items-center justify-between gap-3">
                    <h3 className="font-bold text-navy-900">{k.fase}</h3>
                    <span className={`rounded-full px-3 py-1 text-xs font-bold ${k.warna}`}>{k.label}</span>
                  </div>
                  <p className="mt-2 text-navy-700">{k.isi}</p>
                </article>
              ))}
            </div>
            <p className="mt-6 text-sm text-navy-600">
              Target kosakata: Fase 0 200–250 kata · N5 kumulatif ±900 · N4 kumulatif ±2.400 (termasuk kosakata kerja SSW).
              Program terstruktur menuju lulus JLPT N5/N4 dan JFT-Basic A2 — tanpa janji garansi lulus.
            </p>
          </div>
        </section>

        <section id="harga" className="mx-auto max-w-6xl px-5 py-14">
          <h2 className="text-2xl font-extrabold text-navy-900">Harga — sekali bayar</h2>
          <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {pricing.map((p) => (
              <article key={p.id} className="flex flex-col rounded-2xl border border-navy-100 bg-white p-6 shadow-sm">
                <h3 className="font-bold text-navy-900">{p.nama}</h3>
                <p className="mt-2 text-3xl font-extrabold text-navy-900">{formatRupiah(p.harga)}</p>
                <ul className="mt-4 list-disc space-y-1 pl-5 text-sm text-navy-700">
                  {p.fitur.map((f) => (<li key={f}>{f}</li>))}
                </ul>
              </article>
            ))}
          </div>
          <p className="mt-6 text-sm text-navy-600">Pembayaran dibuka bertahap setelah konten premium dan sistem hak akses siap.</p>
        </section>
      </main>

      <footer className="border-t border-navy-100 py-8 text-center text-sm text-navy-600">
        {site.name} · {site.handle} di TikTok · {site.platformName}
      </footer>
    </div>
  );
}
