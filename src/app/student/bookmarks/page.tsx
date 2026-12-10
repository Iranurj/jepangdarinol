import Link from "next/link";
import type { Metadata } from "next";
import { Bookmark } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { requireRole } from "@/services/auth-service";
import { listBookmarksForUser } from "@/repositories/bookmark-repository";
import { BackendNotice } from "@/components/layout/backend-notice";

export const metadata: Metadata = { title: "Pelajaran Tersimpan — Jepang dari Nol" };

export default async function BookmarksPage() {
  const { user } = await requireRole("STUDENT", "INSTRUCTOR", "ADMIN");

  if (!isSupabaseConfigured()) {
    return (
      <main className="mx-auto max-w-4xl px-5 py-10">
        <BackendNotice />
      </main>
    );
  }

  const supabase = await createClient();
  const bookmarks = await listBookmarksForUser(supabase, user.id);

  return (
    <main className="mx-auto max-w-4xl px-5 py-10">
      <h1 className="flex items-center gap-2 text-2xl font-extrabold text-navy-900">
        <Bookmark className="h-7 w-7 text-brand-500" aria-hidden />
        Pelajaran Tersimpan
      </h1>
      <p className="mt-1 text-navy-700">
        Pelajaran yang kamu simpan dengan tombol “Simpan Pelajaran”.
      </p>

      {bookmarks.length === 0 ? (
        <p className="mt-6 rounded-2xl border border-navy-100 bg-white px-6 py-8 text-center text-navy-700 shadow-sm">
          Belum ada pelajaran tersimpan. Buka sebuah pelajaran lalu tekan
          “Simpan Pelajaran” untuk menyimpannya di sini.
        </p>
      ) : (
        <ul className="mt-6 space-y-3">
          {bookmarks.map((b) => (
            <li key={b.id}>
              <Link
                href={`/student/lessons/${b.lesson_id}`}
                className="block rounded-2xl border border-navy-100 bg-white px-5 py-4 shadow-sm hover:border-brand-300"
              >
                <span className="block font-bold text-navy-900">{b.lessonTitle}</span>
                <span className="block text-sm text-navy-600">
                  Modul {b.moduleCode} — {b.moduleTitle} · Disimpan{" "}
                  {new Date(b.created_at).toLocaleDateString("id-ID", {
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                  })}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
