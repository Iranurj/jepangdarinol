-- Migrasi 0004 — Fitur nyata paket 3 (keputusan pemilik 10 Des 2026):
-- sertifikat per level, bookmark pelajaran, status baca pengumuman.
-- Semua tabel baru WAJIB RLS owner-only.

-- ---------- Sertifikat per level ----------
-- Tabel certificates (migrasi 0001) terikat kursus; sertifikat program
-- diterbitkan per LEVEL (FASE0/N5/N4), jadi tambahkan level_id dan
-- keunikan per (pengguna, level). course_id tetap diisi kursus induk level.
alter table public.certificates
  add column if not exists level_id uuid references public.course_levels (id) on delete cascade;
alter table public.certificates
  drop constraint if exists certificates_user_id_course_id_key;
alter table public.certificates
  add constraint certificates_user_level_unique unique (user_id, level_id);
create index if not exists idx_certificates_level on public.certificates (level_id);

-- ---------- Bookmark pelajaran (Simpan Pelajaran) ----------
create table if not exists public.user_bookmarks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  lesson_id uuid not null references public.lessons (id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (user_id, lesson_id)
);
create index if not exists idx_bookmarks_user on public.user_bookmarks (user_id, created_at desc);

alter table public.user_bookmarks enable row level security;
create policy bookmarks_own_select on public.user_bookmarks
  for select to authenticated using (user_id = auth.uid());
create policy bookmarks_own_insert on public.user_bookmarks
  for insert to authenticated with check (user_id = auth.uid());
create policy bookmarks_own_delete on public.user_bookmarks
  for delete to authenticated using (user_id = auth.uid());

-- ---------- Status baca pengumuman ----------
create table if not exists public.announcement_reads (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  announcement_id uuid not null references public.announcements (id) on delete cascade,
  read_at timestamptz not null default now(),
  unique (user_id, announcement_id)
);
create index if not exists idx_announcement_reads_user on public.announcement_reads (user_id);

alter table public.announcement_reads enable row level security;
create policy announcement_reads_own_select on public.announcement_reads
  for select to authenticated using (user_id = auth.uid());
create policy announcement_reads_own_insert on public.announcement_reads
  for insert to authenticated with check (user_id = auth.uid());
