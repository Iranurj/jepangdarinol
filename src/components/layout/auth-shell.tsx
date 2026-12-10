import Link from "next/link";
import { CalendarClock, Check, ShieldCheck, Sparkles } from "lucide-react";
import { site } from "@/config/site";
import { isSupabaseConfigured } from "@/lib/supabase/config";

const CHECKS = [
  "Materi terstruktur dari N5 hingga N1",
  "Belajar kapan saja, di mana saja",
  "Pantau progres dengan mudah",
];

const WELCOME: Record<"login" | "register", { judul: string; sub: string }> = {
  login: {
    judul: "Selamat Datang Kembali!",
    sub: "Lanjutkan perjalanan belajarmu menuju Jepang bersama kami.",
  },
  register: {
    judul: "Selamat Datang!",
    sub: "Buat akun gratis dan mulai perjalanan belajarmu menuju Jepang bersama kami.",
  },
};

function BrandRow({ light = false }: { light?: boolean }) {
  return (
    <Link href="/" className="flex items-center gap-3">
      <span
        aria-hidden
        className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-500 font-jp text-2xl font-bold text-white shadow"
      >
        日
      </span>
      <span className="leading-tight">
        <span className={`block font-extrabold ${light ? "text-white" : "text-navy-900"}`}>
          {site.name}
        </span>
        <span className={`block text-xs ${light ? "text-white/75" : "text-navy-500"}`}>
          Platform belajar bahasa Jepang
        </span>
      </span>
    </Link>
  );
}

function BottomStrip() {
  const items = [
    { icon: CalendarClock, label: "Belajar Fleksibel" },
    { icon: ShieldCheck, label: "Aman & Terpercaya" },
    { icon: Sparkles, label: "Untuk Masa Depanmu" },
  ];
  return (
    <ul className="mt-10 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 border-t border-navy-100 pt-5 text-sm font-semibold text-navy-600">
      {items.map((item) => (
        <li key={item.label} className="flex items-center gap-1.5">
          <item.icon className="h-4 w-4 text-brand-500" aria-hidden />
          {item.label}
        </li>
      ))}
    </ul>
  );
}

function NotConfiguredNotice() {
  if (isSupabaseConfigured()) return null;
  return (
    <p
      role="status"
      className="mb-5 rounded-xl bg-warm-300 px-4 py-3 text-sm font-semibold text-navy-900"
    >
      Backend Supabase belum dikonfigurasi di lingkungan ini, jadi formulir
      belum dapat memproses data. Ini keadaan lingkungan pengembangan, bukan
      kesalahan kamu.
    </p>
  );
}

/**
 * Kerangka halaman auth gaya mockup:
 * - login/register: desktop dua kolom (panel gambar + formulir);
 *   mobile hero ringkas di atas + lembar formulir putih bersudut atas
 *   membulat menimpa hero, dekorasi torii di dasar lembar.
 * - simple: kartu tengah sederhana (lupa/atur ulang kata sandi).
 */
export function AuthShell({
  variant,
  children,
}: {
  variant: "login" | "register" | "simple";
  children: React.ReactNode;
}) {
  if (variant === "simple") {
    return (
      <div className="flex min-h-screen flex-col bg-navy-50">
        <header className="border-b border-navy-100 bg-white">
          <div className="mx-auto max-w-6xl px-5 py-4">
            <BrandRow />
          </div>
        </header>
        <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-5 py-10">
          <NotConfiguredNotice />
          <div className="rounded-3xl border border-navy-100 bg-white p-6 shadow-sm sm:p-8">
            {children}
          </div>
        </main>
      </div>
    );
  }

  const welcome = WELCOME[variant];

  return (
    <div className="min-h-screen bg-white lg:grid lg:grid-cols-2">
      {/* Panel gambar */}
      <div className="relative overflow-hidden lg:min-h-screen">
        <div
          aria-hidden
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: "url(/images/hero-fuji.jpg)" }}
        />
        <div
          aria-hidden
          className="absolute inset-0 bg-gradient-to-t from-navy-950/70 via-navy-950/10 to-white/30 lg:bg-gradient-to-t lg:from-navy-950/60 lg:via-transparent lg:to-white/20"
        />
        <div className="relative flex flex-col px-5 pb-16 pt-5 sm:px-8 lg:h-full lg:px-12 lg:py-10">
          <BrandRow light />
          <div className="mt-8 lg:mt-auto">
            <h2 className="text-3xl font-extrabold leading-tight text-white drop-shadow sm:text-4xl">
              {welcome.judul}
            </h2>
            <p className="mt-2 max-w-md text-white/85">{welcome.sub}</p>
            {/* Coretan kuas merah (dekoratif, pola mobile mockup) */}
            <svg
              viewBox="0 0 220 14"
              aria-hidden
              className="mt-3 h-3 w-48 text-brand-500 lg:hidden"
              preserveAspectRatio="none"
            >
              <path
                d="M2 9 C 60 3, 150 12, 218 5"
                stroke="currentColor"
                strokeWidth="6"
                strokeLinecap="round"
                fill="none"
              />
            </svg>
            <ul className="mt-6 hidden space-y-2.5 lg:block">
              {CHECKS.map((c) => (
                <li key={c} className="flex items-center gap-2.5 font-semibold text-white">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-brand-500">
                    <Check className="h-4 w-4" aria-hidden />
                  </span>
                  {c}
                </li>
              ))}
            </ul>
            <p className="mt-8 hidden max-w-md rounded-2xl bg-white/12 p-4 text-white backdrop-blur-sm lg:block">
              <span className="font-jp text-lg font-bold">がんばってください！</span>
              <span className="block text-sm text-white/85">Semangat belajar!</span>
            </p>
          </div>
        </div>
      </div>

      {/* Lembar formulir */}
      <div className="relative z-10 -mt-10 rounded-t-[2rem] bg-white px-5 pb-8 pt-8 shadow-[0_-8px_30px_rgba(24,26,34,0.08)] sm:px-8 lg:mt-0 lg:flex lg:items-center lg:justify-center lg:rounded-none lg:px-12 lg:shadow-none">
        <div className="mx-auto w-full max-w-md">
          <NotConfiguredNotice />
          {children}
          <BottomStrip />
          {/* Siluet torii + matahari dekoratif di dasar lembar (mobile) */}
          <div aria-hidden className="pointer-events-none mt-6 flex justify-center lg:hidden">
            <svg viewBox="0 0 120 44" className="h-11 w-32 text-brand-200" fill="currentColor">
              <circle cx="60" cy="16" r="10" className="text-brand-100" />
              <path d="M14 6h92l-4 6H18l-4-6z" />
              <path d="M26 14h68v5H26z" />
              <path d="M34 19h6v21h-6zM80 19h6v21h-6z" />
              <path d="M52 22h16v4H52z" />
            </svg>
          </div>
        </div>
      </div>
    </div>
  );
}
