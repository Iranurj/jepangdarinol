-- Migrasi 0002 — Row Level Security (Phase 2)
-- Prinsip: data privat hanya pemiliknya; konten terbit dibaca publik;
-- pembayaran & langganan hanya ditulis server (service role);
-- audit_logs hanya-tambah, dibaca ADMIN.

-- ---------- Fungsi pembantu (anti-rekursi) ----------
create or replace function public.current_role()
returns text language sql security definer set search_path = public stable as $$
  select role_id from public.profiles where id = auth.uid()
$$;

create or replace function public.is_admin()
returns boolean language sql security definer set search_path = public stable as $$
  select coalesce(public.current_role() = 'ADMIN', false)
$$;

create or replace function public.is_staff()
returns boolean language sql security definer set search_path = public stable as $$
  select coalesce(public.current_role() in ('ADMIN','INSTRUCTOR'), false)
$$;

-- ---------- Aktifkan RLS di semua tabel ----------
alter table public.roles enable row level security;
alter table public.profiles enable row level security;
alter table public.instructors enable row level security;
alter table public.courses enable row level security;
alter table public.course_levels enable row level security;
alter table public.modules enable row level security;
alter table public.lessons enable row level security;
alter table public.lesson_resources enable row level security;
alter table public.vocabulary enable row level security;
alter table public.kanji enable row level security;
alter table public.grammar enable row level security;
alter table public.listening_materials enable row level security;
alter table public.reading_materials enable row level security;
alter table public.quizzes enable row level security;
alter table public.questions enable row level security;
alter table public.answer_options enable row level security;
alter table public.quiz_attempts enable row level security;
alter table public.quiz_answers enable row level security;
alter table public.enrollments enable row level security;
alter table public.lesson_progress enable row level security;
alter table public.flashcards enable row level security;
alter table public.flashcard_reviews enable row level security;
alter table public.learning_streaks enable row level security;
alter table public.achievements enable row level security;
alter table public.user_achievements enable row level security;
alter table public.certificates enable row level security;
alter table public.subscription_plans enable row level security;
alter table public.payments enable row level security;
alter table public.subscriptions enable row level security;
alter table public.announcements enable row level security;
alter table public.audit_logs enable row level security;

-- ---------- Referensi & profil ----------
create policy roles_read on public.roles
  for select to anon, authenticated using (true);
create policy roles_write_admin on public.roles
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

create policy profiles_read_own on public.profiles
  for select to authenticated using (id = auth.uid() or public.is_admin());
create policy profiles_insert_own on public.profiles
  for insert to authenticated with check (id = auth.uid());
create policy profiles_update_own on public.profiles
  for update to authenticated
  using (id = auth.uid() or public.is_admin())
  with check (
    public.is_admin()
    or (id = auth.uid() and role_id = public.current_role())  -- siswa tidak bisa menaikkan role sendiri
  );

create policy instructors_read_public on public.instructors
  for select to anon, authenticated using (is_active or public.is_admin());
create policy instructors_write_admin on public.instructors
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- ---------- Konten kurikulum: baca terbit, tulis staff ----------
create policy courses_read on public.courses
  for select to anon, authenticated using (is_published or public.is_staff());
create policy courses_write on public.courses
  for all to authenticated using (public.is_staff()) with check (public.is_staff());

create policy levels_read on public.course_levels
  for select to anon, authenticated using (is_published or public.is_staff());
create policy levels_write on public.course_levels
  for all to authenticated using (public.is_staff()) with check (public.is_staff());

create policy modules_read on public.modules
  for select to anon, authenticated using (is_published or public.is_staff());
create policy modules_write on public.modules
  for all to authenticated using (public.is_staff()) with check (public.is_staff());

create policy lessons_read on public.lessons
  for select to anon, authenticated using (is_published or public.is_staff());
create policy lessons_write on public.lessons
  for all to authenticated using (public.is_staff()) with check (public.is_staff());

create policy resources_read on public.lesson_resources
  for select to anon, authenticated using (
    public.is_staff() or exists (
      select 1 from public.lessons l where l.id = lesson_id and l.is_published
    )
  );
create policy resources_write on public.lesson_resources
  for all to authenticated using (public.is_staff()) with check (public.is_staff());

-- ---------- Konten keterampilan: baca publik, tulis staff ----------
create policy vocabulary_read on public.vocabulary
  for select to anon, authenticated using (true);
create policy vocabulary_write on public.vocabulary
  for all to authenticated using (public.is_staff()) with check (public.is_staff());

create policy kanji_read on public.kanji
  for select to anon, authenticated using (true);
create policy kanji_write on public.kanji
  for all to authenticated using (public.is_staff()) with check (public.is_staff());

create policy grammar_read on public.grammar
  for select to anon, authenticated using (true);
create policy grammar_write on public.grammar
  for all to authenticated using (public.is_staff()) with check (public.is_staff());

create policy listening_read on public.listening_materials
  for select to anon, authenticated using (true);
create policy listening_write on public.listening_materials
  for all to authenticated using (public.is_staff()) with check (public.is_staff());

create policy reading_read on public.reading_materials
  for select to anon, authenticated using (true);
create policy reading_write on public.reading_materials
  for all to authenticated using (public.is_staff()) with check (public.is_staff());

-- ---------- Kuis & soal ----------
create policy quizzes_read on public.quizzes
  for select to anon, authenticated using (is_published or public.is_staff());
create policy quizzes_write on public.quizzes
  for all to authenticated using (public.is_staff()) with check (public.is_staff());

create policy questions_read on public.questions
  for select to anon, authenticated using (
    public.is_staff() or exists (
      select 1 from public.quizzes q where q.id = quiz_id and q.is_published
    )
  );
create policy questions_write on public.questions
  for all to authenticated using (public.is_staff()) with check (public.is_staff());

create policy options_read on public.answer_options
  for select to anon, authenticated using (
    public.is_staff() or exists (
      select 1 from public.questions qs
      join public.quizzes q on q.id = qs.quiz_id
      where qs.id = question_id and q.is_published
    )
  );
create policy options_write on public.answer_options
  for all to authenticated using (public.is_staff()) with check (public.is_staff());

-- ---------- Data belajar privat: hanya pemilik ----------
create policy attempts_own on public.quiz_attempts
  for all to authenticated
  using (user_id = auth.uid() or public.is_staff())
  with check (user_id = auth.uid());

create policy answers_own on public.quiz_answers
  for all to authenticated
  using (
    public.is_staff() or exists (
      select 1 from public.quiz_attempts a where a.id = attempt_id and a.user_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.quiz_attempts a where a.id = attempt_id and a.user_id = auth.uid()
    )
  );

create policy enrollments_own on public.enrollments
  for all to authenticated
  using (user_id = auth.uid() or public.is_admin())
  with check (user_id = auth.uid());

create policy progress_own on public.lesson_progress
  for all to authenticated
  using (user_id = auth.uid() or public.is_staff())
  with check (user_id = auth.uid());

create policy flashcards_own on public.flashcards
  for all to authenticated
  using (user_id is null or user_id = auth.uid() or public.is_admin())
  with check (user_id = auth.uid());

create policy reviews_own on public.flashcard_reviews
  for all to authenticated
  using (user_id = auth.uid() or public.is_admin())
  with check (user_id = auth.uid());

create policy streaks_own on public.learning_streaks
  for all to authenticated
  using (user_id = auth.uid() or public.is_admin())
  with check (user_id = auth.uid());

create policy achievements_read on public.achievements
  for select to anon, authenticated using (true);
create policy achievements_write on public.achievements
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

create policy userach_own on public.user_achievements
  for select to authenticated
  using (user_id = auth.uid() or public.is_admin());
create policy userach_insert on public.user_achievements
  for insert to authenticated with check (user_id = auth.uid());

create policy certificates_own on public.certificates
  for select to authenticated
  using (user_id = auth.uid() or public.is_admin());

-- ---------- Monetisasi: baca sendiri, tulis server saja ----------
create policy plans_read on public.subscription_plans
  for select to anon, authenticated using (is_active or public.is_admin());
create policy plans_write_admin on public.subscription_plans
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

create policy payments_read_own on public.payments
  for select to authenticated using (user_id = auth.uid() or public.is_admin());
-- Tanpa kebijakan insert/update/delete untuk klien: hanya service role (server)
-- yang boleh membuat/mengubah pembayaran, setelah verifikasi webhook.

create policy subscriptions_read_own on public.subscriptions
  for select to authenticated using (user_id = auth.uid() or public.is_admin());
-- Sama: tulis hanya service role.

-- ---------- Sistem ----------
create policy announcements_read on public.announcements
  for select to anon, authenticated using (is_published or public.is_admin());
create policy announcements_write on public.announcements
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

create policy audit_read_admin on public.audit_logs
  for select to authenticated using (public.is_admin());
create policy audit_insert on public.audit_logs
  for insert to authenticated with check (actor_id = auth.uid() or public.is_admin());
-- Tidak ada kebijakan update/delete: log hanya-tambah untuk semua peran klien.
