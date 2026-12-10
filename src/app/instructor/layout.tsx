import Link from "next/link";
import { site } from "@/config/site";
import { LogoutButton } from "@/modules/auth/components/logout-button";

const NAV = [
  { href: "/instructor", label: "Ringkasan" },
  { href: "/instructor/content", label: "Konten" },
  { href: "/instructor/quizzes", label: "Kuis" },
  { href: "/instructor/students", label: "Progres Siswa" },
];

export default function InstructorLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <div className="min-h-screen bg-white">
      <header className="border-b border-navy-100 bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-4 px-5 py-4">
          <Link href="/instructor" className="text-lg font-extrabold text-navy-900">
            🇯🇵 {site.name} · Pengajar
          </Link>
          <nav aria-label="Pengajar" className="ml-auto flex flex-wrap items-center gap-4 text-sm font-medium text-navy-700">
            {NAV.map((item) => (
              <Link key={item.href} href={item.href} className="hover:text-accent-600">
                {item.label}
              </Link>
            ))}
            <LogoutButton />
          </nav>
        </div>
      </header>
      {children}
    </div>
  );
}
