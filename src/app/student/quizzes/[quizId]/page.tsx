import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { requireRole } from "@/services/auth-service";
import { getQuizWithQuestions } from "@/repositories/course-repository";
import { QuizPlayer } from "@/modules/quizzes/components/quiz-player";
import { BackendNotice } from "@/components/layout/backend-notice";

export const metadata: Metadata = { title: "Kuis — Jepang dari Nol" };

export default async function QuizPage({
  params,
}: {
  params: Promise<{ quizId: string }>;
}) {
  const { quizId } = await params;
  await requireRole("STUDENT", "INSTRUCTOR", "ADMIN");

  if (!isSupabaseConfigured()) {
    return (
      <main className="mx-auto max-w-3xl px-5 py-10">
        <BackendNotice />
      </main>
    );
  }

  const supabase = await createClient();
  const quiz = await getQuizWithQuestions(supabase, quizId);
  if (!quiz) notFound();

  return (
    <main className="mx-auto max-w-3xl px-5 py-10">
      {quiz.module_id && (
        <Link
          href={`/student/modules/${quiz.module_id}`}
          className="font-semibold text-accent-600 hover:underline"
        >
          ← Kembali ke modul
        </Link>
      )}
      <h1 className="mb-6 mt-3 text-3xl font-extrabold text-navy-900">{quiz.title}</h1>
      <QuizPlayer quiz={quiz} />
    </main>
  );
}
