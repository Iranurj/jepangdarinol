import Link from "next/link";
import { Search } from "lucide-react";
import { site } from "@/config/site";
import { LogoutButton } from "@/modules/auth/components/logout-button";
import { NotificationBell } from "@/components/dashboard/notification-bell";
import {
  StudentBottomNav,
  StudentSidebarNav,
} from "@/components/dashboard/student-nav";

/**
 * Kerangka area siswa gaya mockup: sidebar navy gelap (desktop) dengan
 * ilustrasi torii di dasar, header berisi pencarian nyata + lonceng
 * notifikasi nyata, dan navigasi bawah 5 item (mobile).
 */
export default function StudentLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <div className="min-h-screen bg-navy-50 lg:grid lg:grid-cols-[264px_1fr]">
      {/* Sidebar desktop */}
      <aside className="sticky top-0 hidden h-screen flex-col overflow-hidden bg-navy-900 text-white lg:flex">
        <div className="p-5 pb-2">
          <Link href="/student" className="flex items-center gap-3">
            <span
              aria-hidden
              className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-500 font-jp text-2xl font-bold text-white"
            >
              日
            </span>
            <span className="leading-tight">
              <span className="block font-extrabold">{site.name}</span>
              <span className="block text-xs text-white/60">Belajar Bahasa Jepang</span>
            </span>
          </Link>
        </div>
        <div className="flex-1 overflow-y-auto px-4 py-4">
          <StudentSidebarNav />
        </div>
        <div className="px-4 pb-3">
          <LogoutButton />
        </div>
        <div
          aria-hidden
          className="h-36 shrink-0 bg-cover bg-top opacity-80"
          style={{
            backgroundImage:
              "linear-gradient(to bottom, #181A22 0%, transparent 45%), url(/images/torii.jpg)",
          }}
        />
      </aside>

      {/* Kolom konten */}
      <div className="flex min-h-screen min-w-0 flex-col">
        <header className="sticky top-0 z-30 border-b border-navy-100 bg-white/95 backdrop-blur">
          <div className="mx-auto flex w-full max-w-6xl items-center gap-3 px-4 py-3 sm:px-5">
            <Link href="/student" className="flex items-center gap-2 lg:hidden">
              <span
                aria-hidden
                className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-500 font-jp text-lg font-bold text-white"
              >
                日
              </span>
              <span className="font-extrabold text-navy-900">{site.name}</span>
            </Link>

            <form
              action="/student/search"
              method="get"
              role="search"
              className="mx-auto hidden w-full max-w-xl items-center sm:flex"
            >
              <label htmlFor="student-search" className="sr-only">
                Cari materi, kosakata, kanji, atau tata bahasa
              </label>
              <div className="relative w-full">
                <Search
                  className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-navy-400"
                  aria-hidden
                />
                <input
                  id="student-search"
                  name="q"
                  type="search"
                  placeholder="Cari materi, kosakata, atau kanji…"
                  className="min-h-[44px] w-full rounded-full border border-navy-200 bg-navy-50 py-2.5 pl-12 pr-4 text-navy-900 placeholder:text-navy-400 focus:border-brand-400 focus:outline-none"
                />
              </div>
            </form>

            <div className="ml-auto flex items-center gap-2 sm:ml-0">
              <Link
                href="/student/search"
                aria-label="Cari materi"
                className="flex h-11 w-11 items-center justify-center rounded-full bg-navy-50 text-navy-800 hover:bg-navy-100 sm:hidden"
              >
                <Search className="h-5 w-5" aria-hidden />
              </Link>
              <NotificationBell />
            </div>
          </div>
        </header>

        <div className="flex-1 pb-20 lg:pb-0">{children}</div>
      </div>

      <StudentBottomNav />
    </div>
  );
}
