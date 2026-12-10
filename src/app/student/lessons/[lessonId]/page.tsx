import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { requireRole } from "@/services/auth-service";
import {
  getLessonById,
  getLevelById,
  getModuleById,
  listResourcesByLesson,
} from "@/repositories/course-repository";
import { listCompletedLessonIds } from "@/repositories/progress-repository";
import { canAccessLevel } from "@/services/subscription-service";
import { getVideoProvider } from "@/modules/lessons/video-provider";
import { CompleteLessonButton } from "@/modules/lessons/components/complete-lesson-button";
import { BackendNotice } from "@/components/layout/backend-notice";

export const metadata: Metadata = { title: "Pelajaran — Jepang dari Nol" };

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
      <main className="mx-auto max-w-4xl px-5 py-10">
        <h1 className="text-2xl font-extrabold text-navy-900">Pelajaran premium 🔒</h1>
        <p className="mt-2 text-navy-700">
          Pelajaran ini ada di paket premium. Aktifkan paketmu di halaman
          Langganan Saya untuk membukanya.
        </p>
        <Link
          href="/student/subscription"
          className="mt-4 inline-block font-bold text-accent-600 hover:underline"
        >
          Lihat paket →
        </Link>
      </main>
    );
  }

  const [resources, completedIds] = await Promise.all([
    listResourcesByLesson(supabase, lessonId),
    listCompletedLessonIds(supabase, user.id),
  ]);

  const provider = getVideoProvider(lesson.video_provider);
  const embedUrl =
    provider && lesson.video_ref ? provider.getEmbedUrl(lesson.video_ref) : null;
  const body =
    typeof lesson.content?.body === "string" ? lesson.content.body : null;
  const paragraphs = body ? body.split(/\n{2,}/).filter(Boolean) : [];

  return (
    <main className="mx-auto max-w-4xl px-5 py-10">
      {mod && (
        <Link
          href={`/student/modules/${mod.id}`}
          className="font-semibold text-accent-600 hover:underline"
        >
          ← Modul {mod.code} — {mod.title}
        </Link>
      )}
      <h1 className="mt-3 text-3xl font-extrabold text-navy-900">{lesson.title}</h1>

      {embedUrl && (
        <div className="mt-6 aspect-video overflow-hidden rounded-2xl border border-navy-100">
          <iframe
            src={embedUrl}
            title={lesson.title}
            className="h-full w-full"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        </div>
      )}

      {paragraphs.length > 0 ? (
        <div className="mt-6 space-y-4 text-navy-900">
          {paragraphs.map((p, i) => (
            <p key={i} className="leading-relaxed">
              {p}
            </p>
          ))}
        </div>
      ) : (
        !embedUrl && (
          <p className="mt-6 rounded-2xl border border-navy-100 bg-navy-50 px-6 py-8 text-center text-navy-700">
            Isi pelajaran ini belum ditambahkan pengajar.
          </p>
        )
      )}

      {resources.length > 0 && (
        <section className="mt-8">
          <h2 className="text-lg font-extrabold text-navy-900">Materi pendukung</h2>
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
                    className="font-semibold text-accent-600 hover:underline"
                  >
                    {r.title} ({r.resource_type})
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

      <div className="mt-10 border-t border-navy-100 pt-6">
        <CompleteLessonButton
          lessonId={lesson.id}
          completed={completedIds.includes(lesson.id)}
        />
      </div>
    </main>
  );
}
