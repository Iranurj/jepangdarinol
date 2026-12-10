import type { SupabaseClient } from "@supabase/supabase-js";
import type {
  Course,
  CourseLevel,
  GrammarItem,
  Lesson,
  LessonResource,
  Module,
  Quiz,
  Question,
  VocabularyItem,
} from "@/types";

/** Akses data kurikulum & konten. Semua query tunduk pada RLS. */

export interface LevelWithModules extends CourseLevel {
  modules: Module[];
}

export interface CourseWithLevels extends Course {
  levels: LevelWithModules[];
}

export async function listPublishedCourses(
  supabase: SupabaseClient
): Promise<Course[]> {
  const { data, error } = await supabase
    .from("courses")
    .select("id, slug, title, description, is_published, sort_order")
    .eq("is_published", true)
    .order("sort_order");
  if (error) throw new Error(`Gagal membaca katalog: ${error.message}`);
  return (data as Course[]) ?? [];
}

export async function getCourseBySlug(
  supabase: SupabaseClient,
  slug: string
): Promise<CourseWithLevels | null> {
  const { data, error } = await supabase
    .from("courses")
    .select(
      "id, slug, title, description, is_published, sort_order, course_levels(id, course_id, code, title, description, is_premium, is_published, sort_order, modules(id, level_id, code, title, summary, is_free, is_published, sort_order))"
    )
    .eq("slug", slug)
    .maybeSingle();
  if (error) throw new Error(`Gagal membaca kursus: ${error.message}`);
  if (!data) return null;

  const raw = data as unknown as {
    course_levels?: (CourseLevel & { modules?: Module[] })[];
  } & Course;
  const levels = (raw.course_levels ?? [])
    .slice()
    .sort((a, b) => a.sort_order - b.sort_order)
    .map((level) => ({
      ...level,
      modules: (level.modules ?? [])
        .slice()
        .sort((a, b) => a.sort_order - b.sort_order),
    }));
  return { ...raw, levels };
}

export async function getModuleById(
  supabase: SupabaseClient,
  moduleId: string
): Promise<Module | null> {
  const { data, error } = await supabase
    .from("modules")
    .select("id, level_id, code, title, summary, is_free, is_published, sort_order")
    .eq("id", moduleId)
    .maybeSingle();
  if (error) throw new Error(`Gagal membaca modul: ${error.message}`);
  return (data as Module | null) ?? null;
}

export async function getLevelById(
  supabase: SupabaseClient,
  levelId: string
): Promise<CourseLevel | null> {
  const { data, error } = await supabase
    .from("course_levels")
    .select("id, course_id, code, title, description, is_premium, is_published, sort_order")
    .eq("id", levelId)
    .maybeSingle();
  if (error) throw new Error(`Gagal membaca level: ${error.message}`);
  return (data as CourseLevel | null) ?? null;
}

export async function listLessonsByModule(
  supabase: SupabaseClient,
  moduleId: string
): Promise<Lesson[]> {
  const { data, error } = await supabase
    .from("lessons")
    .select(
      "id, module_id, title, lesson_type, video_provider, video_ref, content, is_preview, is_published, sort_order"
    )
    .eq("module_id", moduleId)
    .order("sort_order");
  if (error) throw new Error(`Gagal membaca pelajaran: ${error.message}`);
  return (data as Lesson[]) ?? [];
}

export async function getLessonById(
  supabase: SupabaseClient,
  lessonId: string
): Promise<Lesson | null> {
  const { data, error } = await supabase
    .from("lessons")
    .select(
      "id, module_id, title, lesson_type, video_provider, video_ref, content, is_preview, is_published, sort_order"
    )
    .eq("id", lessonId)
    .maybeSingle();
  if (error) throw new Error(`Gagal membaca pelajaran: ${error.message}`);
  return (data as Lesson | null) ?? null;
}

export async function listResourcesByLesson(
  supabase: SupabaseClient,
  lessonId: string
): Promise<LessonResource[]> {
  const { data, error } = await supabase
    .from("lesson_resources")
    .select("id, lesson_id, resource_type, title, storage_path, external_url")
    .eq("lesson_id", lessonId)
    .order("created_at");
  if (error) throw new Error(`Gagal membaca sumber daya: ${error.message}`);
  return (data as LessonResource[]) ?? [];
}

export async function listVocabularyByModule(
  supabase: SupabaseClient,
  moduleId: string
): Promise<VocabularyItem[]> {
  const { data, error } = await supabase
    .from("vocabulary")
    .select(
      "id, module_id, japanese, kana, romaji, meaning_id, example_jp, example_romaji, example_id, audio_url, sort_order"
    )
    .eq("module_id", moduleId)
    .order("sort_order");
  if (error) throw new Error(`Gagal membaca kosakata: ${error.message}`);
  return (data as VocabularyItem[]) ?? [];
}

export async function listGrammarByModule(
  supabase: SupabaseClient,
  moduleId: string
): Promise<GrammarItem[]> {
  const { data, error } = await supabase
    .from("grammar")
    .select(
      "id, module_id, pattern, formula, explanation_id, example_jp, example_romaji, example_id, jlpt_level, sort_order"
    )
    .eq("module_id", moduleId)
    .order("sort_order");
  if (error) throw new Error(`Gagal membaca tata bahasa: ${error.message}`);
  return (data as GrammarItem[]) ?? [];
}

export async function listQuizzesByModule(
  supabase: SupabaseClient,
  moduleId: string
): Promise<Quiz[]> {
  const { data, error } = await supabase
    .from("quizzes")
    .select(
      "id, module_id, lesson_id, title, quiz_type, time_limit_seconds, pass_score, max_score, is_published"
    )
    .eq("module_id", moduleId)
    .order("created_at");
  if (error) throw new Error(`Gagal membaca kuis: ${error.message}`);
  return (data as Quiz[]) ?? [];
}

/** Daftar lengkap untuk panel staff (termasuk draft; RLS membatasi ke staff). */
export async function listAllCourses(
  supabase: SupabaseClient
): Promise<Course[]> {
  const { data, error } = await supabase
    .from("courses")
    .select("id, slug, title, description, is_published, sort_order")
    .order("sort_order");
  if (error) throw new Error(`Gagal membaca kursus: ${error.message}`);
  return (data as Course[]) ?? [];
}

export async function listAllLevels(
  supabase: SupabaseClient
): Promise<CourseLevel[]> {
  const { data, error } = await supabase
    .from("course_levels")
    .select("id, course_id, code, title, description, is_premium, is_published, sort_order")
    .order("sort_order");
  if (error) throw new Error(`Gagal membaca level: ${error.message}`);
  return (data as CourseLevel[]) ?? [];
}

export async function listAllModules(
  supabase: SupabaseClient
): Promise<Module[]> {
  const { data, error } = await supabase
    .from("modules")
    .select("id, level_id, code, title, summary, is_free, is_published, sort_order")
    .order("sort_order");
  if (error) throw new Error(`Gagal membaca modul: ${error.message}`);
  return (data as Module[]) ?? [];
}

export async function listAllLessons(
  supabase: SupabaseClient
): Promise<Lesson[]> {
  const { data, error } = await supabase
    .from("lessons")
    .select(
      "id, module_id, title, lesson_type, video_provider, video_ref, content, is_preview, is_published, sort_order"
    )
    .order("sort_order");
  if (error) throw new Error(`Gagal membaca pelajaran: ${error.message}`);
  return (data as Lesson[]) ?? [];
}

export async function listAllQuizzes(
  supabase: SupabaseClient
): Promise<Quiz[]> {
  const { data, error } = await supabase
    .from("quizzes")
    .select(
      "id, module_id, lesson_id, title, quiz_type, time_limit_seconds, pass_score, max_score, is_published"
    )
    .order("created_at", { ascending: false });
  if (error) throw new Error(`Gagal membaca kuis: ${error.message}`);
  return (data as Quiz[]) ?? [];
}

export interface QuizWithQuestions extends Quiz {
  questions: Question[];
}

export async function getQuizWithQuestions(
  supabase: SupabaseClient,
  quizId: string
): Promise<QuizWithQuestions | null> {
  const { data, error } = await supabase
    .from("quizzes")
    .select(
      "id, module_id, lesson_id, title, quiz_type, time_limit_seconds, pass_score, max_score, is_published, questions(id, quiz_id, section, question_text, media_url, sort_order, answer_options(id, question_id, label, option_text, is_correct, explanation_id))"
    )
    .eq("id", quizId)
    .maybeSingle();
  if (error) throw new Error(`Gagal membaca kuis: ${error.message}`);
  if (!data) return null;

  const raw = data as unknown as Quiz & { questions?: Question[] };
  const questions = (raw.questions ?? [])
    .slice()
    .sort((a, b) => a.sort_order - b.sort_order)
    .map((q) => ({
      ...q,
      answer_options: (q.answer_options ?? [])
        .slice()
        .sort((a, b) => a.label.localeCompare(b.label)),
    }));
  return { ...raw, questions };
}
