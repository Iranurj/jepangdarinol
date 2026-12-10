import Link from "next/link";
import { Music2 } from "lucide-react";
import { site } from "@/config/site";

const nav = [
  { label: "Beranda", href: "/" },
  { label: "Program", href: "/#program" },
  { label: "Metode Belajar", href: "/#metode" },
  { label: "FAQ", href: "/#faq" },
  { label: "Masuk", href: "/login" },
];

/** Footer publik gaya mockup: logo, tautan, sosial, copyright, pola gelombang. */
export function PublicFooter() {
  return (
    <footer className="border-t border-navy-100 bg-white">
      <div className="mx-auto flex max-w-6xl flex-col items-center gap-6 px-5 py-10 md:flex-row md:justify-between">
        <div className="flex items-center gap-3">
          <span
            aria-hidden
            className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-500 font-jp text-2xl font-bold text-white"
          >
            日
          </span>
          <span className="leading-tight">
            <span className="block text-base font-extrabold text-navy-900">{site.name}</span>
            <span className="block text-xs text-navy-500">
              Tempat memulai perjalanan bahasa Jepangmu.
            </span>
          </span>
        </div>

        <nav aria-label="Footer" className="flex flex-wrap justify-center gap-5 text-sm font-medium text-navy-700">
          {nav.map((n) => (
            <Link key={n.label} href={n.href} className="hover:text-brand-500">
              {n.label}
            </Link>
          ))}
        </nav>

        <div className="flex flex-col items-center gap-2 md:items-end">
          <a
            href="https://www.tiktok.com/@jepangdarinol"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 rounded-full bg-navy-900 px-4 py-2 text-sm font-bold text-white hover:bg-navy-700"
          >
            <Music2 className="h-4 w-4" aria-hidden />
            {site.handle}
          </a>
          <p className="text-xs text-navy-500">
            © {new Date().getFullYear()} {site.name}. Semua hak dilindungi.
          </p>
        </div>
      </div>
      <div
        aria-hidden
        className="h-8 opacity-70"
        style={{
          backgroundImage:
            "radial-gradient(circle at 50% 0, transparent 62%, #DCE8F7 63%, #DCE8F7 72%, transparent 73%)",
          backgroundSize: "44px 22px",
          backgroundRepeat: "repeat-x",
        }}
      />
    </footer>
  );
}
