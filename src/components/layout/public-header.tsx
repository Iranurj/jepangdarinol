import Link from "next/link";
import { site } from "@/config/site";
import { PublicMobileMenu } from "@/components/layout/public-mobile-menu";

const nav = [
  { label: "Beranda", href: "/", aktif: true },
  { label: "Program", href: "/#program", aktif: false },
  { label: "Metode Belajar", href: "/#metode", aktif: false },
  { label: "Keunggulan", href: "/#keunggulan", aktif: false },
  { label: "FAQ", href: "/#faq", aktif: false },
];

/** Header publik gaya mockup: logo merah 日, nav jangkar, Masuk + Daftar Gratis. */
export function PublicHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-navy-100 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center gap-4 px-5 py-3">
        <Link href="/" className="flex items-center gap-3" aria-label={site.name}>
          <span
            aria-hidden
            className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-500 font-jp text-2xl font-bold text-white shadow-sm"
          >
            日
          </span>
          <span className="leading-tight">
            <span className="block text-base font-extrabold text-navy-900">{site.name}</span>
            <span className="block text-xs text-navy-500">Belajar Bahasa Jepang</span>
          </span>
        </Link>

        <nav aria-label="Utama" className="ml-auto hidden items-center gap-6 text-sm font-medium lg:flex">
          {nav.map((n) => (
            <Link
              key={n.label}
              href={n.href}
              aria-current={n.aktif ? "page" : undefined}
              className={
                n.aktif
                  ? "font-bold text-brand-500 underline decoration-brand-500 decoration-2 underline-offset-8"
                  : "text-navy-700 hover:text-brand-500"
              }
            >
              {n.label}
            </Link>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-2 lg:ml-6">
          <Link
            href="/login"
            className="hidden rounded-full bg-navy-50 px-5 py-2.5 text-sm font-bold text-navy-800 hover:bg-navy-100 sm:inline-flex"
          >
            Masuk
          </Link>
          <Link
            href="/register"
            className="inline-flex rounded-full bg-brand-500 px-5 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-brand-600"
          >
            Daftar Gratis
          </Link>
          <PublicMobileMenu />
        </div>
      </div>
    </header>
  );
}
