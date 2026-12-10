"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Award,
  Bookmark,
  CreditCard,
  Home,
  Layers,
  LayoutGrid,
} from "lucide-react";

export const STUDENT_NAV = [
  { href: "/student", label: "Beranda", icon: Home },
  { href: "/courses", label: "Kursus Saya", icon: LayoutGrid },
  { href: "/student/flashcards", label: "Flashcard", icon: Layers },
  { href: "/student/certificates", label: "Sertifikat", icon: Award },
  { href: "/student/bookmarks", label: "Tersimpan", icon: Bookmark },
  { href: "/student/subscription", label: "Langganan", icon: CreditCard },
] as const;

function isActive(pathname: string, href: string): boolean {
  if (href === "/student") return pathname === "/student";
  return pathname === href || pathname.startsWith(`${href}/`);
}

/** Navigasi sidebar desktop area siswa. */
export function StudentSidebarNav() {
  const pathname = usePathname();
  return (
    <nav aria-label="Siswa" className="space-y-1">
      {STUDENT_NAV.map((item) => {
        const Icon = item.icon;
        const active = isActive(pathname, item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold transition-colors ${
              active
                ? "bg-brand-500 text-white shadow"
                : "text-white/75 hover:bg-white/10 hover:text-white"
            }`}
          >
            <Icon className="h-5 w-5 shrink-0" aria-hidden />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}

/** Navigasi bawah mobile area siswa (5 item). */
export function StudentBottomNav() {
  const pathname = usePathname();
  const items = STUDENT_NAV.slice(0, 5);
  return (
    <nav
      aria-label="Siswa (mobile)"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-navy-100 bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden"
    >
      <div className="grid grid-cols-5">
        {items.map((item) => {
          const Icon = item.icon;
          const active = isActive(pathname, item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={`flex flex-col items-center gap-1 px-1 py-2.5 text-[11px] font-semibold ${
                active ? "text-brand-600" : "text-navy-500"
              }`}
            >
              <Icon className="h-5 w-5" aria-hidden />
              {item.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
