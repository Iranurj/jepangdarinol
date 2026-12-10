-- Migrasi 0001 — Skema inti Nihongo Learning Platform (Phase 2)
-- PostgreSQL (Supabase). Semua tabel: PK UUID, timestamp, FK eksplisit.

create extension if not exists "pgcrypto";

-- ---------- Utilitas ----------
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end $$;

-- ---------- Identitas & peran ----------
create table public.roles (
  id text primary key,               -- STUDENT | INSTRUCTOR | ADMIN
  description text not null,
  created_at timestamptz not null default now()
);

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  role_id text not null default 'STUDENT' references public.roles (id),
  display_name text,
  avatar_url text,
  locale text not null default 'id',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger trg_profiles_updated before update on public.profiles
  for each row execute function public.set_updated_at();

create table public.instructors (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references public.profiles (id) on delete cascade,
  bio text,
  specialization text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger trg_instructors_updated before update on public.instructors
  for each row execute function public.set_updated_at();

-- ---------- Kurikulum ----------
create table public.courses (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  description text,
  is_published boolean not null default false,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger trg_courses_updated before update on public.courses
  for each row execute function public.set_updated_at();

create table public.course_levels (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses (id) on delete cascade,
  code text not null,                -- FASE0 | KARIR | N5 | N4 | N3 | N2 | N1
  title text not null,
  description text,
  is_premium boolean not null default false,
  is_published boolean not null default false,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (course_id, code)
);
create index idx_levels_course on public.course_levels (course_id);
create trigger trg_levels_updated before update on public.course_levels
  for each row execute function public.set_updated_at();

create table public.modules (
  id uuid primary key default gen_random_uuid(),
  level_id uuid not null references public.course_levels (id) on delete cascade,
  code text not null,                -- 0.1 | K01 | M01 ...
  title text not null,
  summary text,
  is_free boolean not null default false,
  is_published boolean not null default false,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (level_id, code)
);
create index idx_modules_level on public.modules (level_id);
create trigger trg_modules_updated before update on public.modules
  for each row execute function public.set_updated_at();

create table public.lessons (
  id uuid primary key default gen_random_uuid(),
  module_id uuid not null references public.modules (id) on delete cascade,
  title text not null,
  lesson_type text not null default 'mixed'
    check (lesson_type in ('video','text','audio','mixed')),
  video_provider text,               -- interface VideoProvider: 'youtube' | 'private_hls' | null
  video_ref text,                    -- id/url video pada provider
  content jsonb not null default '{}'::jsonb,
  is_preview boolean not null default false,
  is_published boolean not null default false,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index idx_lessons_module on public.lessons (module_id);
create trigger trg_lessons_updated before update on public.lessons
  for each row execute function public.set_updated_at();

create table public.lesson_resources (
  id uuid primary key default gen_random_uuid(),
  lesson_id uuid not null references public.lessons (id) on delete cascade,
  resource_type text not null check (resource_type in ('pdf','audio','image','link')),
  title text not null,
  storage_path text,
  external_url text,
  created_at timestamptz not null default now()
);
create index idx_resources_lesson on public.lesson_resources (lesson_id);

-- ---------- Konten keterampilan ----------
create table public.vocabulary (
  id uuid primary key default gen_random_uuid(),
  module_id uuid references public.modules (id) on delete set null,
  japanese text not null,
  kana text not null,
  romaji text not null,
  meaning_id text not null,
  example_jp text,
  example_romaji text,
  example_id text,
  audio_url text,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index idx_vocab_module on public.vocabulary (module_id);
create trigger trg_vocab_updated before update on public.vocabulary
  for each row execute function public.set_updated_at();

create table public.kanji (
  id uuid primary key default gen_random_uuid(),
  character text not null unique,
  meaning_id text not null,
  onyomi text,
  kunyomi text,
  jlpt_level text check (jlpt_level in ('N5','N4','N3','N2','N1')),
  stroke_count int,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger trg_kanji_updated before update on public.kanji
  for each row execute function public.set_updated_at();

create table public.grammar (
  id uuid primary key default gen_random_uuid(),
  module_id uuid references public.modules (id) on delete set null,
  pattern text not null,
  formula text,
  explanation_id text not null,
  example_jp text,
  example_romaji text,
  example_id text,
  jlpt_level text check (jlpt_level in ('N5','N4','N3','N2','N1')),
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index idx_grammar_module on public.grammar (module_id);
create trigger trg_grammar_updated before update on public.grammar
  for each row execute function public.set_updated_at();

create table public.listening_materials (
  id uuid primary key default gen_random_uuid(),
  module_id uuid references public.modules (id) on delete set null,
  title text not null,
  audio_url text not null,
  transcript_jp text,
  transcript_id text,
  duration_seconds int,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index idx_listening_module on public.listening_materials (module_id);
create trigger trg_listening_updated before update on public.listening_materials
  for each row execute function public.set_updated_at();

create table public.reading_materials (
  id uuid primary key default gen_random_uuid(),
  module_id uuid references public.modules (id) on delete set null,
  title text not null,
  text_jp text not null,
  translation_id text,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index idx_reading_module on public.reading_materials (module_id);
create trigger trg_reading_updated before update on public.reading_materials
  for each row execute function public.set_updated_at();

-- ---------- Penilaian ----------
create table public.quizzes (
  id uuid primary key default gen_random_uuid(),
  module_id uuid references public.modules (id) on delete cascade,
  lesson_id uuid references public.lessons (id) on delete cascade,
  title text not null,
  quiz_type text not null default 'practice'
    check (quiz_type in ('practice','exam_simulation')),
  time_limit_seconds int,
  pass_score numeric,
  max_score numeric,
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (module_id is not null or lesson_id is not null)
);
create index idx_quizzes_module on public.quizzes (module_id);
create trigger trg_quizzes_updated before update on public.quizzes
  for each row execute function public.set_updated_at();

create table public.questions (
  id uuid primary key default gen_random_uuid(),
  quiz_id uuid not null references public.quizzes (id) on delete cascade,
  section text not null default 'moji_goi'
    check (section in ('moji_goi','bunpou','dokkai','choukai','kaiwa_hyougen')),
  question_text text not null,
  media_url text,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index idx_questions_quiz on public.questions (quiz_id);
create trigger trg_questions_updated before update on public.questions
  for each row execute function public.set_updated_at();

create table public.answer_options (
  id uuid primary key default gen_random_uuid(),
  question_id uuid not null references public.questions (id) on delete cascade,
  label text not null check (label in ('A','B','C','D')),
  option_text text not null,
  is_correct boolean not null default false,
  explanation_id text,
  created_at timestamptz not null default now(),
  unique (question_id, label)
);
create index idx_options_question on public.answer_options (question_id);

create table public.quiz_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  quiz_id uuid not null references public.quizzes (id) on delete cascade,
  started_at timestamptz not null default now(),
  submitted_at timestamptz,
  score numeric,
  max_score numeric,
  passed boolean,
  created_at timestamptz not null default now()
);
create index idx_attempts_user on public.quiz_attempts (user_id);
create index idx_attempts_quiz on public.quiz_attempts (quiz_id);

create table public.quiz_answers (
  id uuid primary key default gen_random_uuid(),
  attempt_id uuid not null references public.quiz_attempts (id) on delete cascade,
  question_id uuid not null references public.questions (id) on delete cascade,
  selected_option_id uuid references public.answer_options (id) on delete set null,
  is_correct boolean,
  created_at timestamptz not null default now(),
  unique (attempt_id, question_id)
);
create index idx_answers_attempt on public.quiz_answers (attempt_id);

-- ---------- Belajar & gamifikasi ----------
create table public.enrollments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  course_id uuid not null references public.courses (id) on delete cascade,
  enrolled_at timestamptz not null default now(),
  unique (user_id, course_id)
);
create index idx_enrollments_user on public.enrollments (user_id);

create table public.lesson_progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  lesson_id uuid not null references public.lessons (id) on delete cascade,
  status text not null default 'not_started'
    check (status in ('not_started','in_progress','completed')),
  progress_seconds int not null default 0,
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, lesson_id)
);
create index idx_progress_user on public.lesson_progress (user_id);
create trigger trg_progress_updated before update on public.lesson_progress
  for each row execute function public.set_updated_at();

create table public.flashcards (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles (id) on delete cascade,  -- null = kartu sistem
  vocabulary_id uuid references public.vocabulary (id) on delete set null,
  deck_name text not null default 'Umum',
  front text not null,
  back text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index idx_flashcards_user on public.flashcards (user_id);
create trigger trg_flashcards_updated before update on public.flashcards
  for each row execute function public.set_updated_at();

create table public.flashcard_reviews (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  flashcard_id uuid not null references public.flashcards (id) on delete cascade,
  ease_factor numeric not null default 2.5,
  interval_days int not null default 0,
  repetitions int not null default 0,
  last_grade int check (last_grade between 0 and 5),
  due_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, flashcard_id)
);
create index idx_reviews_user_due on public.flashcard_reviews (user_id, due_at);
create trigger trg_reviews_updated before update on public.flashcard_reviews
  for each row execute function public.set_updated_at();

create table public.learning_streaks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references public.profiles (id) on delete cascade,
  current_streak int not null default 0,
  longest_streak int not null default 0,
  last_activity_date date,
  total_xp int not null default 0,
  level int not null default 1,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger trg_streaks_updated before update on public.learning_streaks
  for each row execute function public.set_updated_at();

create table public.achievements (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  name text not null,
  description text,
  xp_reward int not null default 0,
  icon text,
  created_at timestamptz not null default now()
);

create table public.user_achievements (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  achievement_id uuid not null references public.achievements (id) on delete cascade,
  earned_at timestamptz not null default now(),
  unique (user_id, achievement_id)
);
create index idx_userach_user on public.user_achievements (user_id);

create table public.certificates (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  course_id uuid not null references public.courses (id) on delete cascade,
  certificate_no text not null unique,
  verify_code text not null,
  issued_at timestamptz not null default now(),
  unique (user_id, course_id)
);
create index idx_certificates_user on public.certificates (user_id);

-- ---------- Monetisasi ----------
create table public.subscription_plans (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,           -- GRATIS | N5 | N4 | BUNDEL
  name text not null,
  price_idr int not null default 0 check (price_idr >= 0),
  billing_type text not null default 'one_time'
    check (billing_type in ('free','one_time','recurring')),
  features jsonb not null default '[]'::jsonb,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger trg_plans_updated before update on public.subscription_plans
  for each row execute function public.set_updated_at();

create table public.payments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  plan_id uuid not null references public.subscription_plans (id),
  provider text not null,
  provider_ref text,
  amount_idr int not null check (amount_idr >= 0),
  status text not null default 'pending'
    check (status in ('pending','paid','failed','expired','refunded')),
  paid_at timestamptz,
  raw_webhook jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index idx_payments_user on public.payments (user_id);
create index idx_payments_status on public.payments (status);
create trigger trg_payments_updated before update on public.payments
  for each row execute function public.set_updated_at();

create table public.subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  plan_id uuid not null references public.subscription_plans (id),
  payment_id uuid references public.payments (id) on delete set null,
  status text not null default 'active'
    check (status in ('active','expired','cancelled')),
  starts_at timestamptz not null default now(),
  expires_at timestamptz,              -- null = akses selamanya (sekali bayar)
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index idx_subscriptions_user on public.subscriptions (user_id, status);
create trigger trg_subscriptions_updated before update on public.subscriptions
  for each row execute function public.set_updated_at();

-- ---------- Sistem ----------
create table public.announcements (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  body text not null,
  is_published boolean not null default false,
  published_at timestamptz,
  created_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger trg_announcements_updated before update on public.announcements
  for each row execute function public.set_updated_at();

create table public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references public.profiles (id) on delete set null,
  action text not null,
  entity text not null,
  entity_id text,
  before jsonb,
  after jsonb,
  created_at timestamptz not null default now()
);
create index idx_audit_created on public.audit_logs (created_at desc);
create index idx_audit_actor on public.audit_logs (actor_id);
