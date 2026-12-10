import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { requireRole } from "@/services/auth-service";
import {
  listAllModules,
  listAllQuizzes,
} from "@/repositories/course-repository";
import {
  AddQuestionForm,
  CreateQuizForm,
} from "@/modules/instructor/components/quiz-forms";
import { PublishToggle } from "@/modules/instructor/components/publish-toggle";
import { BackendNotice } from "@/components/layout/backend-notice";

export const metadata: Metadata = { title: "Pembuat Kuis — Pengajar" };

export default async function InstructorQuizzesPage() {
  await requireRole("INSTRUCTOR", "ADMIN");

  if (!isSupabaseConfigured()) {
    return (
      <main className="mx-auto max-w-6xl px-5 py-10">
        <BackendNotice />
      </main>
    );
  }

  const supabase = await createClient();
  const [modules, quizzes] = await Promise.all([
    listAllModules(supabase),
    listAllQuizzes(supabase),
  ]);
  const moduleLabel = (id: string | null) => {
    const m = modules.find((x) => x.id === id);
    return m ? `${m.code} — ${m.title}` : "—";
  };

  return (
    <main className="mx-auto max-w-6xl px-5 py-10">
      <h1 className="text-3xl font-extrabold text-navy-900">Pembuat Kuis</h1>
      <p className="mt-1 text-navy-700">
        Setiap soal wajib punya pembahasan Bahasa Indonesia untuk semua pilihan —
        siswa belajar dari alasannya, bukan sekadar kunci jawaban.
      </p>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <CreateQuizForm modules={modules} />
        <AddQuestionForm quizzes={quizzes} />
      </div>

      <section className="mt-10">
        <h2 className="text-xl font-extrabold text-navy-900">Semua kuis ({quizzes.length})</h2>
        <ul className="mt-3 space-y-2">
          {quizzes.map((q) => (
            <li key={q.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-navy-100 bg-white px-5 py-4 shadow-sm">
              <span className="font-semibold text-navy-900">
                {q.title}
                <span className="ml-2 text-sm font-medium text-navy-500">
                  {moduleLabel(q.module_id)} · {q.quiz_type === "exam_simulation" ? "Simulasi" : "Latihan"}
                </span>
              </span>
              <PublishToggle table="quizzes" id={q.id} published={q.is_published} />
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
