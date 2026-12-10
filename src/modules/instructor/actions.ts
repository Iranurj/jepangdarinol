"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { getCurrentUser } from "@/services/auth-service";
import { logAudit } from "@/services/audit-service";
import {
  courseSchema,
  lessonSchema,
  moduleSchema,
  questionSchema,
  quizSchema,
  type CourseInput,
  type LessonInput,
  type ModuleInput,
  type QuestionInput,
  type QuizInput,
} from "@/lib/validation/content";
import type { ActionResult } from "@/modules/courses/actions";

async function requireStaff(): Promise<
  | { ok: true; userId: string }
  | { ok: false; result: ActionResult }
> {
  if (!isSupabaseConfigured()) {
    return { ok: false, result: { error: "Backend belum dikonfigurasi." } };
  }
  const current = await getCurrentUser();
  if (!current) return { ok: false, result: { error: "Kamu harus masuk dulu." } };
  if (!["INSTRUCTOR", "ADMIN"].includes(current.profile.role_id)) {
    return {
      ok: false,
      result: { error: "Hanya pengajar/admin yang boleh mengelola konten." },
    };
  }
  return { ok: true, userId: current.user.id };
}

const PUBLISHABLE = ["courses", "course_levels", "modules", "lessons", "quizzes"] as const;
type PublishableTable = (typeof PUBLISHABLE)[number];

/** Ubah status terbit (draft ↔ publish) untuk konten kurikulum. */
export async function togglePublishAction(
  table: string,
  id: string,
  published: boolean
): Promise<ActionResult> {
  const staff = await requireStaff();
  if (!staff.ok) return staff.result;
  if (!PUBLISHABLE.includes(table as PublishableTable)) {
    return { error: "Tabel tidak dikenal." };
  }
  const supabase = await createClient();
  const { error } = await supabase
    .from(table)
    .update({ is_published: published })
    .eq("id", id);
  if (error) return { error: `Gagal mengubah status: ${error.message}` };
  await logAudit(supabase, {
    actorId: staff.userId,
    action: published ? "publish" : "unpublish",
    entity: table,
    entityId: id,
  });
  revalidatePath("/instructor/content");
  revalidatePath("/admin/content");
  revalidatePath("/courses");
  return { message: published ? "Konten diterbitkan." : "Konten dijadikan draft." };
}

export async function createCourseAction(input: CourseInput): Promise<ActionResult> {
  const staff = await requireStaff();
  if (!staff.ok) return staff.result;
  const parsed = courseSchema.safeParse(input);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Data tidak valid" };
  }
  const supabase = await createClient();
  const { error } = await supabase.from("courses").insert({
    title: parsed.data.title,
    slug: parsed.data.slug,
    description: parsed.data.description || null,
    is_published: false,
  });
  if (error) return { error: `Gagal membuat kursus: ${error.message}` };
  revalidatePath("/instructor/content");
  return { message: "Kursus dibuat sebagai draft." };
}

export async function createModuleAction(input: ModuleInput): Promise<ActionResult> {
  const staff = await requireStaff();
  if (!staff.ok) return staff.result;
  const parsed = moduleSchema.safeParse(input);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Data tidak valid" };
  }
  const supabase = await createClient();
  const { error } = await supabase.from("modules").insert({
    level_id: parsed.data.levelId,
    code: parsed.data.code,
    title: parsed.data.title,
    summary: parsed.data.summary || null,
    is_free: parsed.data.isFree,
    is_published: false,
  });
  if (error) return { error: `Gagal membuat modul: ${error.message}` };
  revalidatePath("/instructor/content");
  return { message: "Modul dibuat sebagai draft." };
}

export async function createLessonAction(input: LessonInput): Promise<ActionResult> {
  const staff = await requireStaff();
  if (!staff.ok) return staff.result;
  const parsed = lessonSchema.safeParse(input);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Data tidak valid" };
  }
  const supabase = await createClient();
  const { error } = await supabase.from("lessons").insert({
    module_id: parsed.data.moduleId,
    title: parsed.data.title,
    lesson_type: parsed.data.lessonType,
    video_provider: parsed.data.videoRef ? "youtube" : null,
    video_ref: parsed.data.videoRef || null,
    content: parsed.data.body ? { body: parsed.data.body } : {},
    is_preview: parsed.data.isPreview,
    is_published: false,
  });
  if (error) return { error: `Gagal membuat pelajaran: ${error.message}` };
  revalidatePath("/instructor/content");
  return { message: "Pelajaran dibuat sebagai draft." };
}

export async function createQuizAction(input: QuizInput): Promise<ActionResult> {
  const staff = await requireStaff();
  if (!staff.ok) return staff.result;
  const parsed = quizSchema.safeParse(input);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Data tidak valid" };
  }
  const supabase = await createClient();
  const { error } = await supabase.from("quizzes").insert({
    module_id: parsed.data.moduleId,
    title: parsed.data.title,
    quiz_type: parsed.data.quizType,
    is_published: false,
  });
  if (error) return { error: `Gagal membuat kuis: ${error.message}` };
  revalidatePath("/instructor/quizzes");
  return { message: "Kuis dibuat sebagai draft. Tambahkan soalnya di bawah." };
}

export async function addQuestionAction(input: QuestionInput): Promise<ActionResult> {
  const staff = await requireStaff();
  if (!staff.ok) return staff.result;
  const parsed = questionSchema.safeParse(input);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Data tidak valid" };
  }
  const supabase = await createClient();
  const { data: question, error } = await supabase
    .from("questions")
    .insert({
      quiz_id: parsed.data.quizId,
      section: parsed.data.section,
      question_text: parsed.data.questionText,
    })
    .select("id")
    .single();
  if (error) return { error: `Gagal menambah soal: ${error.message}` };

  const questionId = (question as { id: string }).id;
  const { error: optionsError } = await supabase.from("answer_options").insert(
    parsed.data.options.map((o) => ({
      question_id: questionId,
      label: o.label,
      option_text: o.optionText,
      is_correct: o.label === parsed.data.correctLabel,
      explanation_id: o.explanation || null,
    }))
  );
  if (optionsError) {
    return { error: `Soal tersimpan, pilihan gagal: ${optionsError.message}` };
  }
  revalidatePath("/instructor/quizzes");
  return { message: "Soal ditambahkan." };
}
