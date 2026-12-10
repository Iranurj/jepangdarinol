import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  CalendarClock,
  Check,
  ClipboardCheck,
  Layers,
  Play,
  PlayCircle,
  Route,
  Sprout,
  TrendingUp,
} from "lucide-react";
import { site, pricing, formatRupiah } from "@/config/site";
import { PublicHeader } from "@/components/layout/public-header";
import { PublicFooter } from "@/components/layout/public-footer";
import { FaqAccordion, type FaqItem } from "@/components/layout/faq-accordion";

const levelCards = [
  {
    kode: "N5",
    label: "Pemula",
    deskripsi: "Fondasi awal: hiragana, katakana, salam, dan pola kalimat dasar.",
    pastel: "bg-brand-50",
    chip: "bg-brand-500 text-white",
    badge: "START",
    aktif: true,
  },
  {
    kode: "N4",
    label: "Dasar",
    deskripsi: "Setara JFT-Basic A2 — syarat bahasa jalur kerja SSW ke Jepang.",
    pastel: "bg-accent-50",
    chip: "bg-accent-500 text-white",
    badge: null,
    aktif: true,
  },
  {
    kode: "N3",
    label: "Menengah",
    deskripsi: "Percakapan sehari-hari yang lebih natural dan bacaan yang lebih panjang.",
    pastel: "bg-purple-50",
    chip: "bg-purple-500 text-white",
    badge: "Tahap Berikutnya",
    aktif: false,
  },
  {
    kode: "N2",
    label: "Lanjutan",
    deskripsi: "Pemahaman mendalam untuk kebutuhan kerja dan studi di Jepang.",
    pastel: "bg-green-50",
    chip: "bg-success text-white",
    badge: "Tahap Berikutnya",
    aktif: false,
  },
  {
    kode: "N1",
    label: "Mahir",
    deskripsi: "Penguasaan tingkat tertinggi — teks kompleks dan nuansa bahasa formal.",
    pastel: "bg-warm-300/20",
    chip: "bg-warm-500 text-white",
    badge: "Tahap Berikutnya",
    aktif: false,
  },
];

const metodeCards = [
  {
    icon: PlayCircle,
    judul: "Video Pembelajaran",
    isi: "Penjelasan langkah demi langkah dengan contoh nyata, bukan sekadar teori.",
    warna: "bg-brand-50 text-brand-500",
  },
  {
    icon: BookOpen,
    judul: "Kosakata & Kanji",
    isi: "Kartu belajar dan pengulangan terjadwal (flashcard SRS) agar hafalan melekat.",
    warna: "bg-accent-50 text-accent-600",
  },
  {
    icon: Layers,
    judul: "Tata Bahasa",
    isi: "Pola kalimat dibedah satu per satu dengan contoh aksara + romaji + arti.",
    warna: "bg-purple-50 text-purple-600",
  },
  {
    icon: ClipboardCheck,
    judul: "Latihan & Evaluasi",
    isi: "Kuis per modul, simulasi tengah, dan simulasi penuh JLPT dengan pembahasan Bahasa Indonesia.",
    warna: "bg-green-50 text-success",
  },
];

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
    isi: "Satu blok 15–25 menit per hari, mulai dari akarnya: kana → kata-kata terlaris → pola kalimat inti. Yang dijual konsistensi, bukan kecepatan.",
  },
];

const keunggulan = [
  {
    icon: Route,
    judul: "Terstruktur",
    isi: "Kurikulum 57 modul mengikuti silabus resmi JLPT N5–N4 dan JFT-Basic A2.",
  },
  {
    icon: CalendarClock,
    judul: "Fleksibel",
    isi: "Belajar kapan saja lewat HP atau laptop, dengan jalur Sprint, Sambilan, atau Malas tapi Pintar.",
  },
  {
    icon: BarChart3,
    judul: "Terukur",
    isi: "Progres, XP, dan streak terlihat jelas; setiap modul diakhiri target terukur dan kunci jawaban.",
  },
  {
    icon: TrendingUp,
    judul: "Bertahap",
    isi: "Dari kana hingga simulasi ujian penuh — satu langkah kecil setiap hari.",
  },
];

const fakta = [
  { angka: "57", label: "modul terstruktur Fase 0, Karir, N5 & N4" },
  { angka: "305+", label: "soal latihan & simulasi dengan pembahasan Indonesia" },
  { angka: "Sekali bayar", label: "tanpa langganan bulanan untuk paket premium" },
];

const faq: FaqItem[] = [
  {
    tanya: "Apakah cocok untuk pemula yang benar-benar dari nol?",
    jawab:
      "Cocok. Program dimulai dari Fase 0: hiragana, katakana, salam, dan angka — tanpa asumsi pengetahuan sebelumnya. Semua contoh selalu disertai aksara, romaji, dan terjemahan Bahasa Indonesia.",
  },
  {
    tanya: "Apakah harus bisa hiragana dan katakana dulu sebelum mulai?",
    jawab:
      "Tidak. Hiragana dan katakana justru materi pertama yang dipelajari, lengkap dengan urutan goresan mengikuti standar pengajaran sekolah Jepang dan latihan menelusur di kelas kana interaktif.",
  },
  {
    tanya: "Bisakah belajar hanya lewat HP?",
    jawab:
      "Bisa. Seluruh platform dirancang mobile-first: materi, video, flashcard, dan kuis dapat diakses dari HP maupun laptop, dan progresmu tersimpan otomatis.",
  },
  {
    tanya: "Apakah ada persiapan JLPT dan JFT-Basic?",
    jawab:
      "Ada. Kurikulum N5–N4 kami setara cakupan JLPT N5/N4 dan JFT-Basic A2, dilengkapi simulasi tengah dan simulasi penuh dengan pembahasan. Jalur ini juga yang dipakai calon pekerja SSW ke Jepang. Kami tidak menjanjikan garansi lulus — yang kami berikan program terstruktur dengan target terukur di setiap modul.",
  },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white">
      <PublicHeader />

      <main>
        {/* ===== HERO ===== */}
        <section className="relative overflow-hidden">
          <div
            aria-hidden
            className="absolute inset-0 bg-cover bg-center"
            style={{ backgroundImage: "url(/images/hero-fuji.jpg)" }}
          />
          <div aria-hidden className="absolute inset-0 bg-gradient-to-b from-white/70 via-white/40 to-white/85" />
          <div className="relative mx-auto grid max-w-6xl gap-10 px-5 py-14 lg:grid-cols-[1.15fr_0.85fr] lg:py-20">
            <div>
              <p className="inline-flex items-center gap-2 rounded-full bg-white/90 px-4 py-1.5 text-sm font-bold text-navy-800 shadow-sm">
                <Sprout className="h-4 w-4 text-success" aria-hidden />
                Mulai Perjalanan Bahasa Jepangmu
              </p>
              <h1 className="mt-5 text-4xl font-extrabold leading-[1.12] text-navy-900 sm:text-5xl">
                Belajar Bahasa Jepang
                <span className="block text-brand-500">Dimulai Dari Nol.</span>
              </h1>
              <p className="mt-5 max-w-xl text-lg text-navy-700">
                Platform belajar bahasa Jepang untuk pemula Indonesia: dari
                hiragana pertama hingga siap menghadapi JLPT dan JFT-Basic —
                dengan pembahasan full Bahasa Indonesia.
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                <Link
                  href="/register"
                  className="inline-flex min-h-[48px] items-center gap-2 rounded-full bg-brand-500 px-7 py-3 font-bold text-white shadow hover:bg-brand-600"
                >
                  Mulai Belajar Gratis
                  <ArrowRight className="h-5 w-5" aria-hidden />
                </Link>
                <Link
                  href="#metode"
                  className="inline-flex min-h-[48px] items-center gap-2 rounded-full bg-white px-7 py-3 font-bold text-navy-800 shadow hover:bg-navy-50"
                >
                  <Play className="h-5 w-5 text-brand-500" aria-hidden />
                  <span className="lg:hidden">Lihat Demo</span>
                  <span className="hidden lg:inline">Lihat Video</span>
                </Link>
              </div>
              <ul className="mt-7 flex flex-wrap gap-x-6 gap-y-2 font-semibold text-navy-800">
                {["Belajar bertahap", "Materi terstruktur", "Bisa lewat HP"].map((c) => (
                  <li key={c} className="flex items-center gap-2">
                    <span className="flex h-5 w-5 items-center justify-center rounded-full bg-success text-white">
                      <Check className="h-3.5 w-3.5" aria-hidden />
                    </span>
                    {c}
                  </li>
                ))}
              </ul>
            </div>

            {/* Kartu perjalanan belajar (desktop) */}
            <div className="relative hidden lg:block">
              <div className="relative rounded-3xl border border-navy-100 bg-white/95 p-6 shadow-xl backdrop-blur">
                <div className="flex items-center justify-between">
                  <h2 className="font-extrabold text-navy-900">Perjalanan Belajar</h2>
                  <span className="rounded-full bg-brand-500 px-3 py-1 text-xs font-bold text-white">N5</span>
                </div>
                <p className="mt-4 text-center font-jp text-7xl font-bold text-navy-900">あ</p>
                <p className="mt-1 text-center font-bold text-navy-800">A — あ</p>
                <p className="mt-2 text-center text-navy-600">Belajar satu langkah setiap hari.</p>
                <ul className="mt-5 space-y-2.5">
                  {["Hiragana", "Kosakata dasar", "Latihan interaktif"].map((item) => (
                    <li key={item} className="flex items-center gap-2.5 font-semibold text-navy-800">
                      <span className="flex h-5 w-5 items-center justify-center rounded-full bg-brand-50 text-brand-500">
                        <Check className="h-3.5 w-3.5" aria-hidden />
                      </span>
                      {item}
                    </li>
                  ))}
                </ul>
                <div className="absolute -bottom-5 -right-3 rotate-[-4deg] rounded-md bg-warm-300 px-4 py-2.5 shadow-md">
                  <p className="font-jp text-sm font-bold text-navy-900">一歩ずつ</p>
                  <p className="text-xs font-semibold text-navy-800">Selangkah demi selangkah</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ===== PROGRAM / LEVEL ===== */}
        <section id="program" className="mx-auto max-w-6xl scroll-mt-24 px-5 py-14">
          <div className="flex items-end justify-between gap-4 lg:block lg:text-center">
            <h2 className="flex items-center gap-2.5 text-2xl font-extrabold text-navy-900 lg:justify-center lg:text-3xl">
              <span aria-hidden className="h-7 w-1.5 rounded-full bg-brand-500 lg:hidden" />
              <span className="lg:hidden">Pilih Level Belajarmu</span>
              <span className="hidden lg:inline">Pilih perjalanan belajarmu.</span>
            </h2>
            <Link href="/courses" className="shrink-0 font-bold text-brand-600 hover:underline lg:hidden">
              Lihat Semua
            </Link>
          </div>
          <p className="mt-2 hidden text-center text-navy-600 lg:block">
            Kurikulum aktif saat ini: N5 dan N4. Level N3–N1 adalah tahap berikutnya.
          </p>

          <div className="mt-7 flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2 lg:grid lg:snap-none lg:grid-cols-5 lg:overflow-visible">
            {levelCards.map((card) => {
              const inner = (
                <>
                  <div className="flex items-start justify-between gap-2">
                    <span className={`rounded-2xl px-3.5 py-2 font-jp text-xl font-bold ${card.chip}`}>
                      {card.kode}
                    </span>
                    {card.badge && (
                      <span
                        className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${
                          card.aktif ? "bg-navy-900 text-white" : "bg-white/80 text-navy-600"
                        }`}
                      >
                        {card.badge}
                      </span>
                    )}
                  </div>
                  <h3 className="mt-4 text-lg font-extrabold text-navy-900">{card.label}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-navy-600">{card.deskripsi}</p>
                  {card.aktif && (
                    <span className="mt-4 flex h-9 w-9 items-center justify-center rounded-full bg-white shadow">
                      <ArrowRight className="h-4 w-4 text-navy-800" aria-hidden />
                    </span>
                  )}
                </>
              );
              const cls = `w-60 shrink-0 snap-start rounded-3xl p-5 lg:w-auto ${card.pastel}`;
              return card.aktif ? (
                <Link key={card.kode} href="/courses" className={`${cls} transition hover:shadow-md`}>
                  {inner}
                </Link>
              ) : (
                <article key={card.kode} className={cls} aria-label={`${card.kode} ${card.label} — tahap berikutnya`}>
                  {inner}
                </article>
              );
            })}
          </div>
        </section>

        {/* ===== METODE ===== */}
        <section id="metode" className="scroll-mt-24 bg-navy-50/60">
          <div className="mx-auto max-w-6xl px-5 py-14">
            <div className="max-w-2xl">
              <h2 className="text-2xl font-extrabold text-navy-900 lg:text-3xl">
                <span className="lg:hidden">Belajar Lebih Efektif dengan Metode Modern</span>
                <span className="hidden lg:inline">Bukan hanya menonton. Pahami dan praktikkan.</span>
              </h2>
              <p className="mt-3 text-navy-600">
                Setiap modul mengikuti siklus belajar: pelajari → pahami →
                praktikkan → uji. Materi mengikuti silabus resmi JLPT dan
                standar Japan Foundation (Irodori/Marugoto).
              </p>
              <Link
                href="#jalur"
                className="mt-5 inline-flex min-h-[48px] items-center gap-2 rounded-full bg-brand-500 px-6 py-3 font-bold text-white hover:bg-brand-600"
              >
                <span className="lg:hidden">Jelajahi Metode</span>
                <span className="hidden lg:inline">Mulai Belajar Sekarang</span>
                <ArrowRight className="h-5 w-5" aria-hidden />
              </Link>
            </div>

            <div className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {metodeCards.map((m) => (
                <article key={m.judul} className="rounded-3xl border border-navy-100 bg-white p-6 shadow-sm">
                  <span className={`flex h-12 w-12 items-center justify-center rounded-2xl ${m.warna}`}>
                    <m.icon className="h-6 w-6" aria-hidden />
                  </span>
                  <h3 className="mt-4 font-extrabold text-navy-900">{m.judul}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-navy-600">{m.isi}</p>
                </article>
              ))}
              {/* Kartu kelima khusus mobile (fitur nyata: pantau progres) */}
              <article className="rounded-3xl border border-navy-100 bg-white p-6 shadow-sm lg:hidden">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-warm-300/25 text-warm-500">
                  <BarChart3 className="h-6 w-6" aria-hidden />
                </span>
                <h3 className="mt-4 font-extrabold text-navy-900">Progres Belajar</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-navy-600">
                  Progres, XP, dan streak harian terlihat jelas di dashboard siswa.
                </p>
              </article>
            </div>

            {/* Jalur belajar nyata */}
            <div id="jalur" className="mt-12 scroll-mt-24">
              <h3 className="text-xl font-extrabold text-navy-900">Tiga jalur, satu tujuan</h3>
              <div className="mt-4 grid gap-4 md:grid-cols-3">
                {jalur.map((j) => (
                  <article key={j.nama} className="rounded-3xl border border-navy-100 bg-white p-6 shadow-sm">
                    <h4 className="font-bold text-navy-900">{j.nama}</h4>
                    <p className="mt-2 text-sm leading-relaxed text-navy-600">{j.isi}</p>
                  </article>
                ))}
              </div>
              <p className="mt-4 text-sm text-navy-500">
                Standar goresan kana mengikuti panduan Kementerian Pendidikan Jepang (acuan KanjiVG).
                Target kosakata: Fase 0 200–250 kata · N5 kumulatif ±900 · N4 kumulatif ±2.400 termasuk kosakata kerja SSW.
              </p>
            </div>
          </div>
        </section>

        {/* ===== KEUNGGULAN ===== */}
        <section id="keunggulan" className="relative scroll-mt-24 overflow-hidden">
          <div
            aria-hidden
            className="absolute inset-0 bg-cover bg-center"
            style={{ backgroundImage: "url(/images/fuji-malam.jpg)" }}
          />
          <div aria-hidden className="absolute inset-0 bg-navy-950/72" />
          <div className="relative mx-auto max-w-6xl px-5 py-16">
            <h2 className="max-w-2xl text-2xl font-extrabold leading-snug text-white lg:text-3xl">
              Belajar lebih terarah, tanpa harus bingung memulai dari mana.
            </h2>
            <div className="mt-9 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {keunggulan.map((k) => (
                <div key={k.judul}>
                  <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/12 text-warm-300">
                    <k.icon className="h-6 w-6" aria-hidden />
                  </span>
                  <h3 className="mt-3 font-extrabold text-white">{k.judul}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-white/75">{k.isi}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ===== CTA banner mobile ===== */}
        <section className="relative overflow-hidden lg:hidden">
          <div
            aria-hidden
            className="absolute inset-0 bg-cover bg-center"
            style={{ backgroundImage: "url(/images/torii.jpg)" }}
          />
          <div aria-hidden className="absolute inset-0 bg-navy-950/65" />
          <div className="relative px-5 py-12 text-center">
            <h2 className="text-2xl font-extrabold leading-snug text-white">
              Siap Memulai Perjalanan Belajarmu?
            </h2>
            <p className="mx-auto mt-2 max-w-sm text-white/80">
              Buat akun gratis dan selesaikan pelajaran pertamamu hari ini.
            </p>
            <Link
              href="/register"
              className="mt-5 inline-flex min-h-[48px] items-center gap-2 rounded-full bg-brand-500 px-7 py-3 font-bold text-white hover:bg-brand-600"
            >
              Daftar Gratis
              <ArrowRight className="h-5 w-5" aria-hidden />
            </Link>
          </div>
        </section>

        {/* ===== FAKTA PROGRAM (bukan testimoni) ===== */}
        <section className="mx-auto max-w-6xl px-5 py-14">
          <div className="grid gap-4 md:grid-cols-3">
            {fakta.map((f) => (
              <div key={f.label} className="rounded-3xl border border-navy-100 bg-navy-50/60 px-6 py-7 text-center">
                <p className="text-3xl font-extrabold text-brand-500">{f.angka}</p>
                <p className="mt-1.5 text-sm text-navy-600">{f.label}</p>
              </div>
            ))}
          </div>
        </section>

        {/* ===== HARGA ===== */}
        <section id="harga" className="scroll-mt-24 bg-navy-50/60">
          <div className="mx-auto max-w-6xl px-5 py-14">
            <h2 className="text-center text-2xl font-extrabold text-navy-900 lg:text-3xl">
              Harga — sekali bayar
            </h2>
            <p className="mx-auto mt-2 max-w-xl text-center text-navy-600">
              Tanpa langganan bulanan. Aktivasi premium dilakukan setelah
              pembayaran terverifikasi.
            </p>
            <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              {pricing.map((p) => (
                <article
                  key={p.id}
                  className={`flex flex-col rounded-3xl border bg-white p-6 shadow-sm ${
                    p.id === "bundel" ? "border-brand-300 ring-1 ring-brand-200" : "border-navy-100"
                  }`}
                >
                  {p.id === "bundel" && (
                    <span className="mb-3 self-start rounded-full bg-brand-500 px-3 py-1 text-xs font-bold text-white">
                      PALING HEMAT
                    </span>
                  )}
                  <h3 className="font-extrabold text-navy-900">{p.nama}</h3>
                  <p className="mt-2 text-3xl font-extrabold text-navy-900">{formatRupiah(p.harga)}</p>
                  <p className="text-sm text-navy-500">sekali bayar</p>
                  <ul className="mt-4 flex-1 space-y-2 text-sm text-navy-700">
                    {p.fitur.map((f) => (
                      <li key={f} className="flex items-start gap-2">
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-success" aria-hidden />
                        {f}
                      </li>
                    ))}
                  </ul>
                  <Link
                    href="/pricing"
                    className={`mt-6 inline-flex min-h-[44px] items-center justify-center rounded-full px-5 py-2.5 font-bold ${
                      p.id === "bundel"
                        ? "bg-brand-500 text-white hover:bg-brand-600"
                        : "border-2 border-navy-200 text-navy-800 hover:bg-navy-50"
                    }`}
                  >
                    {p.harga === 0 ? "Mulai Gratis" : "Pilih Paket"}
                  </Link>
                </article>
              ))}
            </div>
            <p className="mt-5 text-center text-sm text-navy-500">
              {site.description}
            </p>
          </div>
        </section>

        {/* ===== CTA + FAQ ===== */}
        <section id="faq" className="mx-auto max-w-6xl scroll-mt-24 px-5 py-14">
          <div className="grid items-start gap-8 lg:grid-cols-[0.9fr_1.1fr]">
            <div className="relative overflow-hidden rounded-3xl">
              <div
                aria-hidden
                className="absolute inset-0 bg-cover bg-center"
                style={{ backgroundImage: "url(/images/torii.jpg)" }}
              />
              <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-navy-950/75 via-navy-950/20 to-transparent" />
              <div className="relative flex min-h-72 flex-col justify-end p-7">
                <h2 className="text-2xl font-extrabold leading-snug text-white">
                  Satu langkah kecil hari ini, kemampuan baru untuk masa depan.
                </h2>
                <Link
                  href="/register"
                  className="mt-5 inline-flex min-h-[48px] items-center gap-2 self-start rounded-full bg-brand-500 px-6 py-3 font-bold text-white hover:bg-brand-600"
                >
                  Daftar dan Mulai Belajar
                  <ArrowRight className="h-5 w-5" aria-hidden />
                </Link>
              </div>
            </div>
            <div>
              <h2 className="text-2xl font-extrabold text-navy-900">Pertanyaan yang Sering Ditanyakan</h2>
              <div className="mt-5">
                <FaqAccordion items={faq} />
              </div>
            </div>
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}
