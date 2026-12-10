import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { requireRole } from "@/services/auth-service";
import {
  getLevelById,
  getModuleById,
  listGrammarByModule,
  listLessonsByModule,
  listQuizzesByModule,
  listVocabularyByModule,
} from "@/repositories/course-repository";
import { listCompletedLessonIds } from "@/repositories/progress-repository";
import { canAccessLevel } from "@/services/subscription-service";
import { BackendNotice } from "@/components/layout/backend-notice";

export const metadata: Metadata = { title: "Modul — Jepang dari Nol" };

export default async function ModulePage({
  params,
}: {
  params: Promise<{ moduleId: string }>;
}) {
  const { moduleId } = await params;
  const { user } = await requireRole("STUDENT", "INSTRUCTOR", "ADMIN");

  if (!isSupabaseConfigured()) {
    return (
      <main className="mx-auto max-w-6xl px-5 py-10">
        <BackendNotice />
      </main>
    );
  }

  const supabase = await createClient();
  const mod = await getModuleById(supabase, moduleId);
  if (!mod) notFound();
  const level = await getLevelById(supabase, mod.level_id);

  const [lessons, vocabulary, grammar, quizzes, completedIds] = await Promise.all([
    listLessonsByModule(supabase, moduleId),
    listVocabularyByModule(supabase, moduleId),
    listGrammarByModule(supabase, moduleId),
    listQuizzesByModule(supabase, moduleId),
    listCompletedLessonIds(supabase, user.id),
  ]);
  const completed = new Set(completedIds);
  // Gerbang premium server-side: modul gratis selalu terbuka; modul premium
  // butuh langganan aktif yang mencakup levelnya (Phase 6).
  const fullAccess = mod.is_free
    ? true
    : level
      ? await canAccessLevel(supabase, user.id, level)
      : true;

  return (
    <main className="mx-auto max-w-6xl px-5 py-10">
      <p className="text-sm font-semibold text-navy-600">
        {level?.title} · Modul {mod.code}
      </p>
      <h1 className="mt-1 text-3xl font-extrabold text-navy-900">{mod.title}</h1>
      {mod.summary && <p className="mt-2 max-w-3xl text-navy-700">{mod.summary}</p>}
      {!fullAccess && (
        <p className="mt-4 rounded-xl bg-navy-50 px-4 py-3 text-navy-800">
          Modul ini bagian dari paket premium. Pelajaran bertanda “Cuplikan” bisa
          dibuka gratis; sisanya terbuka setelah paket aktif (lihat halaman
          Langganan Saya).
        </p>
      )}

      <section className="mt-8">
        <h2 className="text-xl font-extrabold text-navy-900">Pelajaran</h2>
        {lessons.length === 0 ? (
          <p className="mt-2 text-navy-600">Belum ada pelajaran di modul ini.</p>
        ) : (
          <ol className="mt-3 space-y-2">
            {lessons.map((lesson, i) => {
              const accessible = fullAccess || lesson.is_preview;
              return (
                <li
                  key={lesson.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-navy-100 bg-white px-5 py-4 shadow-sm"
                >
                  <span className="font-semibold text-navy-900">
                    {i + 1}. {lesson.title}
                    {completed.has(lesson.id) && (
                      <span className="ml-2 text-success">✓ selesai</span>
                    )}
                    {lesson.is_preview && (
                      <span className="ml-2 rounded-full bg-warm-300 px-2 py-0.5 text-xs font-bold text-navy-900">
                        CUPLIKAN
                      </span>
                    )}
                  </span>
                  {accessible ? (
                    <Link
                      href={`/student/lessons/${lesson.id}`}
                      className="font-bold text-accent-600 hover:underline"
                    >
                      Buka →
                    </Link>
                  ) : (
                    <span className="font-semibold text-navy-400">🔒 Premium</span>
                  )}
                </li>
              );
            })}
          </ol>
        )}
      </section>

      <section className="mt-10">
        <h2 className="text-xl font-extrabold text-navy-900">
          Kosakata ({vocabulary.length})
        </h2>
        {vocabulary.length === 0 ? (
          <p className="mt-2 text-navy-600">Belum ada kosakata untuk modul ini.</p>
        ) : (
          <div className="mt-3 overflow-x-auto rounded-2xl border border-navy-100">
            <table className="w-full min-w-[560px] text-left text-sm">
              <thead className="bg-navy-50 text-navy-900">
                <tr>
                  <th className="px-4 py-3">Jepang</th>
                  <th className="px-4 py-3">Kana</th>
                  <th className="px-4 py-3">Romaji</th>
                  <th className="px-4 py-3">Arti</th>
                </tr>
              </thead>
              <tbody>
                {vocabulary.map((v) => (
                  <tr key={v.id} className="border-t border-navy-100">
                    <td className="px-4 py-2 font-jp text-base">{v.japanese}</td>
                    <td className="px-4 py-2 font-jp">{v.kana}</td>
                    <td className="px-4 py-2">{v.romaji}</td>
                    <td className="px-4 py-2">{v.meaning_id}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="mt-10">
        <h2 className="text-xl font-extrabold text-navy-900">
          Tata Bahasa ({grammar.length})
        </h2>
        {grammar.length === 0 ? (
          <p className="mt-2 text-navy-600">Belum ada pola tata bahasa untuk modul ini.</p>
        ) : (
          <div className="mt-3 grid gap-3 md:grid-cols-2">
            {grammar.map((g) => (
              <article
                key={g.id}
                className="rounded-2xl border border-navy-100 bg-white p-5 shadow-sm"
              >
                <h3 className="font-jp text-lg font-bold text-navy-900">{g.pattern}</h3>
                {g.formula && (
                  <p className="mt-1 font-jp text-navy-700">{g.formula}</p>
                )}
                <p className="mt-2 text-navy-800">{g.explanation_id}</p>
                {g.example_jp && (
                  <p className="mt-2 text-sm text-navy-700">
                    <span className="font-jp">{g.example_jp}</span>
                    {g.example_romaji && <> · {g.example_romaji}</>}
                    {g.example_id && <> — {g.example_id}</>}
                  </p>
                )}
              </article>
            ))}
          </div>
        )}
      </section>

      <section className="mt-10">
        <h2 className="text-xl font-extrabold text-navy-900">Kuis modul</h2>
        {quizzes.length === 0 ? (
          <p className="mt-2 text-navy-600">Belum ada kuis untuk modul ini.</p>
        ) : (
          <ul className="mt-3 space-y-2">
            {quizzes.map((quiz) => (
              <li
                key={quiz.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-navy-100 bg-white px-5 py-4 shadow-sm"
              >
                <span className="font-semibold text-navy-900">
                  {quiz.title}
                  <span className="ml-2 text-sm font-medium text-navy-600">
                    {quiz.quiz_type === "exam_simulation" ? "Simulasi ujian" : "Latihan"}
                  </span>
                </span>
                <Link
                  href={`/student/quizzes/${quiz.id}`}
                  className="font-bold text-accent-600 hover:underline"
                >
                  Mulai →
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
