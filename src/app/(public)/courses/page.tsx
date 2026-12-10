import Link from "next/link";
import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { listPublishedCourses } from "@/repositories/course-repository";
import { BackendNotice } from "@/components/layout/backend-notice";

export const metadata: Metadata = { title: "Katalog Kursus — Jepang dari Nol" };

export default async function CoursesPage() {
  if (!isSupabaseConfigured()) {
    return (
      <main className="mx-auto max-w-6xl px-5 py-14">
        <h1 className="text-3xl font-extrabold text-navy-900">Katalog Kursus</h1>
        <div className="mt-6">
          <BackendNotice />
        </div>
      </main>
    );
  }

  const supabase = await createClient();
  const courses = await listPublishedCourses(supabase);

  return (
    <main className="mx-auto max-w-6xl px-5 py-14">
      <h1 className="text-3xl font-extrabold text-navy-900">Katalog Kursus</h1>
      <p className="mt-2 max-w-2xl text-navy-700">
        Satu jalur terstruktur dari nol: Fase 0, Fase Karir, JLPT N5, lalu N4
        setara JFT-Basic A2 untuk berangkat kerja ke Jepang.
      </p>
      {courses.length === 0 ? (
        <p className="mt-8 rounded-2xl border border-navy-100 bg-navy-50 px-6 py-8 text-center text-navy-700">
          Belum ada kursus yang diterbitkan. Kurikulum sedang disiapkan pengajar.
        </p>
      ) : (
        <div className="mt-8 grid gap-4 md:grid-cols-2">
          {courses.map((course) => (
            <article
              key={course.id}
              className="rounded-2xl border border-navy-100 bg-white p-6 shadow-sm"
            >
              <h2 className="text-xl font-bold text-navy-900">{course.title}</h2>
              {course.description && (
                <p className="mt-2 text-navy-700">{course.description}</p>
              )}
              <Link
                href={`/courses/${course.slug}`}
                className="mt-4 inline-block font-bold text-accent-600 hover:underline"
              >
                Lihat kurikulum →
              </Link>
            </article>
          ))}
        </div>
      )}
    </main>
  );
}
