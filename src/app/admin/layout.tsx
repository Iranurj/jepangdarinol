import Link from "next/link";
import { site } from "@/config/site";
import { LogoutButton } from "@/modules/auth/components/logout-button";

const NAV = [
  { href: "/admin", label: "Overview" },
  { href: "/admin/users", label: "Pengguna" },
  { href: "/admin/payments", label: "Pembayaran" },
  { href: "/admin/content", label: "Konten" },
  { href: "/admin/announcements", label: "Pengumuman" },
];

export default function AdminLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <div className="min-h-screen bg-white">
      <header className="border-b border-navy-100 bg-navy-900 text-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-4 px-5 py-4">
          <Link href="/admin" className="text-lg font-extrabold">
            🇯🇵 {site.name} · Admin
          </Link>
          <nav aria-label="Admin" className="ml-auto flex flex-wrap items-center gap-4 text-sm font-medium">
            {NAV.map((item) => (
              <Link key={item.href} href={item.href} className="hover:text-warm-300">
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
