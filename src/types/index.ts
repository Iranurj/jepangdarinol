/** Tipe bersama platform — mencerminkan skema Supabase (migrasi 0001–0003). */

export type UserRole = "STUDENT" | "INSTRUCTOR" | "ADMIN";

export interface Profile {
  id: string;
  role_id: UserRole;
  display_name: string | null;
  avatar_url: string | null;
  locale: string;
  created_at: string;
  updated_at: string;
}

export interface Course {
  id: string;
  slug: string;
  title: string;
  description: string | null;
  is_published: boolean;
  sort_order: number;
}

export interface CourseLevel {
  id: string;
  course_id: string;
  code: string;
  title: string;
  description: string | null;
  is_premium: boolean;
  is_published: boolean;
  sort_order: number;
}

export interface Module {
  id: string;
  level_id: string;
  code: string;
  title: string;
  summary: string | null;
  is_free: boolean;
  is_published: boolean;
  sort_order: number;
}

export type LessonType = "video" | "text" | "audio" | "mixed";

export interface Lesson {
  id: string;
  module_id: string;
  title: string;
  lesson_type: LessonType;
  video_provider: string | null;
  video_ref: string | null;
  content: Record<string, unknown>;
  is_preview: boolean;
  is_published: boolean;
  sort_order: number;
}

export interface LessonResource {
  id: string;
  lesson_id: string;
  resource_type: "pdf" | "audio" | "image" | "link";
  title: string;
  storage_path: string | null;
  external_url: string | null;
}

export interface VocabularyItem {
  id: string;
  module_id: string | null;
  japanese: string;
  kana: string;
  romaji: string;
  meaning_id: string;
  example_jp: string | null;
  example_romaji: string | null;
  example_id: string | null;
  audio_url: string | null;
  sort_order: number;
}

export interface GrammarItem {
  id: string;
  module_id: string | null;
  pattern: string;
  formula: string | null;
  explanation_id: string;
  example_jp: string | null;
  example_romaji: string | null;
  example_id: string | null;
  jlpt_level: string | null;
  sort_order: number;
}

export interface Quiz {
  id: string;
  module_id: string | null;
  lesson_id: string | null;
  title: string;
  quiz_type: "practice" | "exam_simulation";
  time_limit_seconds: number | null;
  pass_score: number | null;
  max_score: number | null;
  is_published: boolean;
}

export interface AnswerOption {
  id: string;
  question_id: string;
  label: "A" | "B" | "C" | "D";
  option_text: string;
  is_correct: boolean;
  explanation_id: string | null;
}

export interface Question {
  id: string;
  quiz_id: string;
  section: string;
  question_text: string;
  media_url: string | null;
  sort_order: number;
  answer_options: AnswerOption[];
}

export interface Flashcard {
  id: string;
  user_id: string | null;
  vocabulary_id: string | null;
  deck_name: string;
  front: string;
  back: string;
}

export interface FlashcardReviewState {
  ease_factor: number;
  interval_days: number;
  repetitions: number;
  due_at: string;
}

export interface LearningStreak {
  user_id: string;
  current_streak: number;
  longest_streak: number;
  last_activity_date: string | null;
  total_xp: number;
  level: number;
}

export interface SubscriptionPlan {
  id: string;
  code: string;
  name: string;
  price_idr: number;
  billing_type: "free" | "one_time" | "recurring";
  features: string[];
  is_active: boolean;
}

export type PaymentStatus = "pending" | "paid" | "failed" | "expired" | "refunded";

export interface Payment {
  id: string;
  user_id: string;
  plan_id: string;
  provider: string;
  provider_ref: string | null;
  amount_idr: number;
  status: PaymentStatus;
  paid_at: string | null;
  created_at: string;
}

export interface Subscription {
  id: string;
  user_id: string;
  plan_id: string;
  payment_id: string | null;
  status: "active" | "expired" | "cancelled";
  starts_at: string;
  expires_at: string | null;
}

/** Halaman awal tiap peran setelah login. */
export function roleHome(role: UserRole): string {
  switch (role) {
    case "ADMIN":
      return "/admin";
    case "INSTRUCTOR":
      return "/instructor";
    default:
      return "/student";
  }
}
