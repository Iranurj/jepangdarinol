import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { getCourseBySlug } from "@/repositories/course-repository";
import { getCurrentUser } from "@/services/auth-service";
import { isEnrolled } from "@/repositories/progress-repository";
import { EnrollButton } from "@/modules/courses/components/enroll-button";
import { BackendNotice } from "@/components/layout/backend-notice";

export const metadata: Metadata = { title: "Detail Kursus — Jepang dari Nol" };

export default async function CourseDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  if (!isSupabaseConfigured()) {
    return (
      <main className="mx-auto max-w-6xl px-5 py-14">
        <BackendNotice />
      </main>
    );
  }

  const supabase = await createClient();
  const course = await getCourseBySlug(supabase, slug);
  if (!course) notFound();

  const current = await getCurrentUser();
  const enrolled = current
    ? await isEnrolled(supabase, current.user.id, course.id)
    : false;

  return (
    <main className="mx-auto max-w-6xl px-5 py-14">
      <Link href="/courses" className="font-semibold text-accent-600 hover:underline">
        ← Semua kursus
      </Link>
      <h1 className="mt-3 text-3xl font-extrabold text-navy-900">{course.title}</h1>
      {course.description && (
        <p className="mt-2 max-w-3xl text-navy-700">{course.description}</p>
      )}

      <div className="mt-6">
        {current ? (
          <EnrollButton courseId={course.id} enrolled={enrolled} />
        ) : (
          <Link
            href="/login"
            className="inline-flex min-h-[44px] items-center rounded-xl bg-navy-800 px-6 py-3 font-bold text-white hover:bg-navy-700"
          >
            Masuk untuk mendaftar
          </Link>
        )}
      </div>

      {course.levels.map((level) => (
        <section key={level.id} className="mt-10">
          <div className="flex flex-wrap items-center gap-3">
            <h2 className="text-2xl font-extrabold text-navy-900">{level.title}</h2>
            <span
              className={`rounded-full px-3 py-1 text-xs font-bold ${
                level.is_premium
                  ? "bg-navy-800 text-white"
                  : "bg-success text-white"
              }`}
            >
              {level.is_premium ? "PREMIUM" : "GRATIS"}
            </span>
          </div>
          {level.description && (
            <p className="mt-1 text-navy-700">{level.description}</p>
          )}
          {level.modules.length === 0 ? (
            <p className="mt-3 text-navy-600">Modul untuk level ini belum diterbitkan.</p>
          ) : (
            <ol className="mt-4 grid gap-3 md:grid-cols-2">
              {level.modules.map((mod) => (
                <li
                  key={mod.id}
                  className="rounded-2xl border border-navy-100 bg-white p-5 shadow-sm"
                >
                  <div className="flex items-center justify-between gap-3">
                    <h3 className="font-bold text-navy-900">
                      {mod.code} — {mod.title}
                    </h3>
                    <span
                      className={`rounded-full px-2 py-0.5 text-xs font-bold ${
                        mod.is_free ? "bg-success text-white" : "bg-navy-800 text-white"
                      }`}
                    >
                      {mod.is_free ? "GRATIS" : "PREMIUM"}
                    </span>
                  </div>
                  {mod.summary && <p className="mt-1 text-sm text-navy-700">{mod.summary}</p>}
                  <Link
                    href={`/student/modules/${mod.id}`}
                    className="mt-3 inline-block font-bold text-accent-600 hover:underline"
                  >
                    Buka modul →
                  </Link>
                </li>
              ))}
            </ol>
          )}
        </section>
      ))}
    </main>
  );
}
