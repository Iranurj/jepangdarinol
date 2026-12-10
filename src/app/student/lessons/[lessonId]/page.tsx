import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  ExternalLink,
  FileText,
  GraduationCap,
  Layers,
  Lock,
  PlayCircle,
  Target,
} from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { requireRole } from "@/services/auth-service";
import {
  getLessonById,
  getLevelById,
  getModuleById,
  listGrammarByModule,
  listLessonsByModule,
  listQuizzesByModule,
  listResourcesByLesson,
  listVocabularyByModule,
} from "@/repositories/course-repository";
import { listCompletedLessonIds } from "@/repositories/progress-repository";
import { isBookmarked } from "@/repositories/bookmark-repository";
import { canAccessLevel } from "@/services/subscription-service";
import { getVideoProvider } from "@/modules/lessons/video-provider";
import { CompleteLessonButton } from "@/modules/lessons/components/complete-lesson-button";
import { LessonTabs, type LessonTab } from "@/modules/lessons/components/lesson-tabs";
import { BookmarkButton } from "@/components/dashboard/bookmark-button";
import { BackendNotice } from "@/components/layout/backend-notice";

export const metadata: Metadata = { title: "Pelajaran — Jepang dari Nol" };

const CTA_RED =
  "inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-brand-500 px-8 py-3 font-bold text-white hover:bg-brand-600 disabled:opacity-60";

export default async function LessonPage({
  params,
}: {
  params: Promise<{ lessonId: string }>;
}) {
  const { lessonId } = await params;
  const { user } = await requireRole("STUDENT", "INSTRUCTOR", "ADMIN");

  if (!isSupabaseConfigured()) {
    return (
      <main className="mx-auto max-w-4xl px-5 py-10">
        <BackendNotice />
      </main>
    );
  }

  const supabase = await createClient();
  const lesson = await getLessonById(supabase, lessonId);
  if (!lesson) notFound();
  const mod = await getModuleById(supabase, lesson.module_id);
  const level = mod ? await getLevelById(supabase, mod.level_id) : null;

  // Gerbang akses server-side: modul gratis / cuplikan selalu terbuka;
  // sisanya butuh langganan aktif yang mencakup level (Phase 6).
  const fullAccess = mod?.is_free
    ? true
    : level
      ? await canAccessLevel(supabase, user.id, level)
      : true;
  if (!fullAccess && !lesson.is_preview) {
    return (
      <main className="mx-auto max-w-3xl px-5 py-12">
        <p>
          <Link href="/courses" className="font-semibold text-accent-600 hover:underline">
            ← Kembali ke katalog
          </Link>
        </p>
        <div className="mt-6 rounded-3xl border border-warm-400/50 bg-warm-300/10 p-8 text-center">
          <Lock className="mx-auto h-10 w-10 text-warm-500" aria-hidden />
          <h1 className="mt-3 text-2xl font-extrabold text-navy-900">Pelajaran premium</h1>
          <p className="mx-auto mt-2 max-w-md text-navy-700">
            Pelajaran ini ada di paket premium. Aktifkan paketmu untuk
            membukanya — sekali bayar, tanpa langganan bulanan.
          </p>
          <Link
            href="/student/subscription"
            className="mt-5 inline-flex min-h-[44px] items-center rounded-full bg-brand-500 px-6 py-3 font-bold text-white hover:bg-brand-600"
          >
            Lihat paket saya
          </Link>
        </div>
      </main>
    );
  }

  const [resources, completedIds, moduleLessons, quizzes, vocabulary, grammar, bookmarked] =
    await Promise.all([
      listResourcesByLesson(supabase, lessonId),
      listCompletedLessonIds(supabase, user.id),
      listLessonsByModule(supabase, lesson.module_id),
      listQuizzesByModule(supabase, lesson.module_id),
      listVocabularyByModule(supabase, lesson.module_id),
      listGrammarByModule(supabase, lesson.module_id),
      isBookmarked(supabase, user.id, lesson.id),
    ]);

  const provider = getVideoProvider(lesson.video_provider);
  const embedUrl =
    provider && lesson.video_ref ? provider.getEmbedUrl(lesson.video_ref) : null;
  const body =
    typeof lesson.content?.body === "string" ? lesson.content.body : null;
  const paragraphs = body ? body.split(/\n{2,}/).filter(Boolean) : [];
  const completed = completedIds.includes(lesson.id);

  const publishedLessons = moduleLessons.filter((l) => l.is_published);
  const idx = publishedLessons.findIndex((l) => l.id === lesson.id);
  const nextLesson = idx >= 0 ? publishedLessons[idx + 1] : undefined;
  const moduleDone = publishedLessons.filter((l) => completedIds.includes(l.id)).length;

  // ---------- Tab sesuai konten nyata ----------
  const tabs: LessonTab[] = [];

  if (paragraphs.length > 0 || resources.length > 0) {
    tabs.push({
      id: "materi",
      label: "Materi",
      content: (
        <div className="space-y-8">
          {paragraphs.length > 0 ? (
            <div className="space-y-4 text-[17px] leading-relaxed text-navy-800">
              {paragraphs.map((p, i) => (
                <p key={i} className="whitespace-pre-line">
                  {p}
                </p>
              ))}
            </div>
          ) : (
            <p className="rounded-2xl border border-navy-100 bg-navy-50 px-6 py-8 text-center text-navy-700">
              Isi pelajaran ini belum ditambahkan pengajar.
            </p>
          )}
          {resources.length > 0 && (
            <section>
              <h3 className="font-extrabold text-navy-900">Materi pendukung</h3>
              <ul className="mt-3 space-y-2">
                {resources.map((r) => (
                  <li
                    key={r.id}
                    className="rounded-xl border border-navy-100 bg-white px-4 py-3 shadow-sm"
                  >
                    {r.external_url ? (
                      <a
                        href={r.external_url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-2 font-semibold text-accent-600 hover:underline"
                      >
                        <ExternalLink className="h-4 w-4" aria-hidden />
                        {r.title}
                        <span className="text-sm font-normal text-navy-500">({r.resource_type})</span>
                      </a>
                    ) : (
                      <span className="font-semibold text-navy-900">
                        {r.title} ({r.resource_type})
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      ),
    });
  }

  if (quizzes.length > 0) {
    tabs.push({
      id: "latihan",
      label: "Latihan",
      content: (
        <ul className="space-y-3">
          {quizzes.map((q) => (
            <li key={q.id}>
              <Link
                href={`/student/quizzes/${q.id}`}
                className="flex items-center gap-4 rounded-2xl border border-navy-100 bg-white px-5 py-4 shadow-sm hover:border-brand-300"
              >
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-brand-50 text-brand-500">
                  <ClipboardCheck className="h-5 w-5" aria-hidden />
                </span>
                <span>
                  <span className="block font-bold text-navy-900">{q.title}</span>
                  <span className="block text-sm text-navy-600">
                    {q.quiz_type === "exam_simulation" ? "Simulasi ujian" : "Latihan"}
                    {q.pass_score != null ? ` · Nilai lulus ${q.pass_score}` : ""}
                    {q.time_limit_seconds != null
                      ? ` · ${Math.round(q.time_limit_seconds / 60)} menit`
                      : ""}
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      ),
    });
  }

  tabs.push({
    id: "ringkasan",
    label: "Ringkasan",
    content: (
      <div className="space-y-4">
        {mod?.summary && <p className="text-navy-800">{mod.summary}</p>}
        <ul className="space-y-2 text-navy-700">
          {mod && (
            <li className="flex items-center gap-2">
              <BookOpen className="h-4 w-4 shrink-0 text-brand-500" aria-hidden />
              Modul {mod.code} — {mod.title}
            </li>
          )}
          <li className="flex items-center gap-2">
            <Layers className="h-4 w-4 shrink-0 text-accent-500" aria-hidden />
            {publishedLessons.length} pelajaran dalam modul ini · {moduleDone} selesai
          </li>
          <li className="flex items-center gap-2">
            {completed ? (
              <>
                <CheckCircle2 className="h-4 w-4 shrink-0 text-success" aria-hidden />
                Pelajaran ini sudah kamu selesaikan
              </>
            ) : (
              <>
                <Target className="h-4 w-4 shrink-0 text-warm-500" aria-hidden />
                Pelajaran ini belum ditandai selesai
              </>
            )}
          </li>
        </ul>
      </div>
    ),
  });

  const learnItems: string[] = [];
  if (embedUrl) learnItems.push("Video pembelajaran dengan penjelasan langkah demi langkah");
  if (paragraphs.length > 0) learnItems.push("Materi bacaan lengkap pelajaran ini");
  if (vocabulary.length > 0) learnItems.push(`${vocabulary.length} kosakata dari modul ini`);
  if (grammar.length > 0) learnItems.push(`${grammar.length} pola tata bahasa dari modul ini`);
  if (quizzes.length > 0) learnItems.push("Latihan soal untuk menguji pemahamanmu");

  return (
    <main className="mx-auto max-w-5xl px-4 py-6 sm:px-5 lg:py-8">
      {mod && (
        <Link
          href={`/student/modules/${mod.id}`}
          className="font-semibold text-accent-600 hover:underline"
        >
          ← Modul {mod.code} — {mod.title}
        </Link>
      )}

      <div className="mt-4 flex flex-wrap items-center gap-2">
        {level && (
          <span className="rounded-full bg-brand-500 px-3 py-1 text-xs font-bold text-white">
            {level.code} · {level.title}
          </span>
        )}
        <span
          className={`rounded-full px-3 py-1 text-xs font-bold ${
            completed ? "bg-green-50 text-success" : "bg-navy-100 text-navy-700"
          }`}
        >
          {completed ? "Selesai" : "Belum selesai"}
        </span>
      </div>
      <h1 className="mt-3 text-3xl font-extrabold leading-tight text-navy-900">{lesson.title}</h1>
      {mod && (
        <p className="mt-1.5 flex items-center gap-2 text-navy-600">
          <GraduationCap className="h-4 w-4 shrink-0" aria-hidden />
          Modul {mod.code} — {mod.title}
        </p>
      )}

      {/* Hero: pemutar video asli; tanpa video → banner gambar (bukan pemutar palsu) */}
      {embedUrl ? (
        <div className="mt-6 aspect-video overflow-hidden rounded-3xl border border-navy-100">
          <iframe
            src={embedUrl}
            title={lesson.title}
            className="h-full w-full"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        </div>
      ) : (
        <div
          aria-hidden
          className="relative mt-6 h-44 overflow-hidden rounded-3xl bg-cover bg-center sm:h-56"
          style={{ backgroundImage: "url(/images/torii.jpg)" }}
        >
          <span className="absolute inset-0 bg-gradient-to-t from-navy-950/60 to-transparent" />
          <span className="absolute bottom-4 left-5 flex items-center gap-2 text-sm font-bold text-white">
            <FileText className="h-4 w-4" aria-hidden />
            Pelajaran materi — pelajari dengan ritme belajarmu sendiri
          </span>
        </div>
      )}

      <div className="mt-6 flex flex-wrap items-start gap-3">
        <CompleteLessonButton lessonId={lesson.id} completed={completed} className={CTA_RED} />
        <BookmarkButton lessonId={lesson.id} initialBookmarked={bookmarked} />
      </div>

      {learnItems.length > 0 && (
        <section className="mt-8 rounded-3xl border border-navy-100 bg-white p-6 shadow-sm">
          <h2 className="flex items-center gap-2 font-extrabold text-navy-900">
            <PlayCircle className="h-5 w-5 text-brand-500" aria-hidden />
            Yang akan kamu pelajari
          </h2>
          <ul className="mt-3 grid gap-2 sm:grid-cols-2">
            {learnItems.map((item) => (
              <li key={item} className="flex items-start gap-2 text-navy-700">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-success" aria-hidden />
                {item}
              </li>
            ))}
          </ul>
        </section>
      )}

      <div className="mt-8">
        <LessonTabs tabs={tabs} />
      </div>

      {nextLesson && (
        <p className="mt-2">
          <Link
            href={`/student/lessons/${nextLesson.id}`}
            className="inline-flex min-h-[44px] items-center gap-2 font-bold text-accent-600 hover:underline"
          >
            Pelajaran berikutnya: {nextLesson.title}
            <ArrowRight className="h-4 w-4" aria-hidden />
          </Link>
        </p>
      )}
    </main>
  );
}
