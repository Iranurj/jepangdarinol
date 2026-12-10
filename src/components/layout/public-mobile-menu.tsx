"use client";

import { useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";

const nav = [
  { label: "Beranda", href: "/" },
  { label: "Program", href: "/#program" },
  { label: "Metode Belajar", href: "/#metode" },
  { label: "Keunggulan", href: "/#keunggulan" },
  { label: "FAQ", href: "/#faq" },
];

/** Menu hamburger header publik (mobile). */
export function PublicMobileMenu() {
  const [open, setOpen] = useState(false);
  return (
    <div className="lg:hidden">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-label={open ? "Tutup menu" : "Buka menu"}
        className="flex h-11 w-11 items-center justify-center rounded-full text-navy-800 hover:bg-navy-50"
      >
        {open ? <X className="h-6 w-6" aria-hidden /> : <Menu className="h-6 w-6" aria-hidden />}
      </button>
      {open && (
        <nav
          aria-label="Utama (mobile)"
          className="absolute inset-x-0 top-full border-b border-navy-100 bg-white px-5 py-3 shadow-lg"
        >
          {nav.map((n) => (
            <Link
              key={n.label}
              href={n.href}
              onClick={() => setOpen(false)}
              className="block rounded-xl px-3 py-3 font-semibold text-navy-800 hover:bg-navy-50"
            >
              {n.label}
            </Link>
          ))}
          <Link
            href="/login"
            onClick={() => setOpen(false)}
            className="block rounded-xl px-3 py-3 font-semibold text-navy-800 hover:bg-navy-50 sm:hidden"
          >
            Masuk
          </Link>
        </nav>
      )}
    </div>
  );
}
