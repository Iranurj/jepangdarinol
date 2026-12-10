import Link from "next/link";
import { site } from "@/config/site";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export default function AuthLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <div className="flex min-h-screen flex-col bg-navy-50">
      <header className="border-b border-navy-100 bg-white">
        <div className="mx-auto max-w-6xl px-5 py-4">
          <Link href="/" className="text-lg font-extrabold text-navy-900">
            🇯🇵 {site.name}
          </Link>
        </div>
      </header>
      <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-5 py-10">
        {!isSupabaseConfigured() && (
          <p role="status" className="mb-4 rounded-xl bg-warm-300 px-4 py-3 text-sm font-semibold text-navy-900">
            Backend Supabase belum dikonfigurasi di lingkungan ini, jadi formulir
            belum dapat memproses data. Ini keadaan lingkungan pengembangan,
            bukan kesalahan kamu.
          </p>
        )}
        <div className="rounded-2xl border border-navy-100 bg-white p-6 shadow-sm">
          {children}
        </div>
      </main>
    </div>
  );
}
