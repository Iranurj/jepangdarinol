import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { requireRole } from "@/services/auth-service";
import {
  listAllCourses,
  listAllLevels,
  listAllModules,
} from "@/repositories/course-repository";
import { PublishToggle } from "@/modules/instructor/components/publish-toggle";
import { BackendNotice } from "@/components/layout/backend-notice";

export const metadata: Metadata = { title: "Kelola Konten — Admin" };

export default async function AdminContentPage() {
  await requireRole("ADMIN");

  if (!isSupabaseConfigured()) {
    return (
      <main className="mx-auto max-w-6xl px-5 py-10">
        <BackendNotice />
      </main>
    );
  }

  const supabase = await createClient();
  const [courses, levels, modules] = await Promise.all([
    listAllCourses(supabase),
    listAllLevels(supabase),
    listAllModules(supabase),
  ]);

  return (
    <main className="mx-auto max-w-6xl px-5 py-10">
      <h1 className="text-3xl font-extrabold text-navy-900">Konten Terbit / Draft</h1>
      <p className="mt-1 text-navy-700">
        Kontrol penerbitan tingkat kursus, level, dan modul. Perubahan tercatat
        di audit log dan langsung berlaku (tanpa deploy ulang).
      </p>

      <section className="mt-8">
        <h2 className="text-xl font-extrabold text-navy-900">Kursus</h2>
        <ul className="mt-3 space-y-2">
          {courses.map((c) => (
            <li key={c.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-navy-100 bg-white px-5 py-4 shadow-sm">
              <span className="font-semibold text-navy-900">{c.title}</span>
              <PublishToggle table="courses" id={c.id} published={c.is_published} />
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-8">
        <h2 className="text-xl font-extrabold text-navy-900">Level</h2>
        <ul className="mt-3 space-y-2">
          {levels.map((l) => (
            <li key={l.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-navy-100 bg-white px-5 py-4 shadow-sm">
              <span className="font-semibold text-navy-900">
                {l.code} — {l.title}
                {l.is_premium && <span className="ml-2 text-sm font-bold text-navy-500">PREMIUM</span>}
              </span>
              <PublishToggle table="course_levels" id={l.id} published={l.is_published} />
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-8">
        <h2 className="text-xl font-extrabold text-navy-900">Modul</h2>
        <ul className="mt-3 space-y-2">
          {modules.map((m) => (
            <li key={m.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-navy-100 bg-white px-5 py-4 shadow-sm">
              <span className="font-semibold text-navy-900">{m.code} — {m.title}</span>
              <PublishToggle table="modules" id={m.id} published={m.is_published} />
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
