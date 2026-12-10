import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { requireRole } from "@/services/auth-service";
import {
  listAllCourses,
  listAllLessons,
  listAllLevels,
  listAllModules,
} from "@/repositories/course-repository";
import {
  CreateCourseForm,
  CreateLessonForm,
  CreateModuleForm,
} from "@/modules/instructor/components/content-forms";
import { PublishToggle } from "@/modules/instructor/components/publish-toggle";
import { BackendNotice } from "@/components/layout/backend-notice";

export const metadata: Metadata = { title: "Kelola Konten — Pengajar" };

export default async function InstructorContentPage() {
  await requireRole("INSTRUCTOR", "ADMIN");

  if (!isSupabaseConfigured()) {
    return (
      <main className="mx-auto max-w-6xl px-5 py-10">
        <BackendNotice />
      </main>
    );
  }

  const supabase = await createClient();
  const [courses, levels, modules, lessons] = await Promise.all([
    listAllCourses(supabase),
    listAllLevels(supabase),
    listAllModules(supabase),
    listAllLessons(supabase),
  ]);
  const levelCode = (id: string) => levels.find((l) => l.id === id)?.code ?? "?";
  const moduleLabel = (id: string) => {
    const m = modules.find((x) => x.id === id);
    return m ? `${m.code} — ${m.title}` : "?";
  };

  return (
    <main className="mx-auto max-w-6xl px-5 py-10">
      <h1 className="text-3xl font-extrabold text-navy-900">Kelola Konten</h1>
      <p className="mt-1 text-navy-700">
        Buat sebagai draft, periksa, lalu terbitkan. Konten draft tidak terlihat siswa.
      </p>

      <div className="mt-8 grid gap-6 lg:grid-cols-3">
        <CreateCourseForm />
        <CreateModuleForm levels={levels} />
        <CreateLessonForm modules={modules} />
      </div>

      <section className="mt-10">
        <h2 className="text-xl font-extrabold text-navy-900">Kursus ({courses.length})</h2>
        <ul className="mt-3 space-y-2">
          {courses.map((c) => (
            <li key={c.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-navy-100 bg-white px-5 py-4 shadow-sm">
              <span className="font-semibold text-navy-900">
                {c.title} <span className="text-sm font-medium text-navy-500">/{c.slug}</span>
              </span>
              <PublishToggle table="courses" id={c.id} published={c.is_published} />
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-10">
        <h2 className="text-xl font-extrabold text-navy-900">Modul ({modules.length})</h2>
        <ul className="mt-3 space-y-2">
          {modules.map((m) => (
            <li key={m.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-navy-100 bg-white px-5 py-4 shadow-sm">
              <span className="font-semibold text-navy-900">
                [{levelCode(m.level_id)}] {m.code} — {m.title}
                {m.is_free && <span className="ml-2 text-sm font-bold text-success">GRATIS</span>}
              </span>
              <PublishToggle table="modules" id={m.id} published={m.is_published} />
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-10">
        <h2 className="text-xl font-extrabold text-navy-900">Pelajaran ({lessons.length})</h2>
        <ul className="mt-3 space-y-2">
          {lessons.map((l) => (
            <li key={l.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-navy-100 bg-white px-5 py-4 shadow-sm">
              <span className="font-semibold text-navy-900">
                {l.title}
                <span className="ml-2 text-sm font-medium text-navy-500">
                  {moduleLabel(l.module_id)}
                </span>
              </span>
              <PublishToggle table="lessons" id={l.id} published={l.is_published} />
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
