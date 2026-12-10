-- Uji RLS fitur paket 3 (migrasi 0004): user_bookmarks & announcement_reads.
-- Jalankan setelah 00_stub_auth.sql, migrasi 0001–0004, dan seed.
-- Mengikuti pola 01_access_tests.sql: blok DO melempar exception bila gagal.
\set ON_ERROR_STOP on

-- Pengguna uji (id sama dengan 01 agar bisa dijalankan berurutan)
insert into auth.users (id, email) values
  ('11111111-1111-1111-1111-111111111111', 'siswa-a@test.local'),
  ('22222222-2222-2222-2222-222222222222', 'siswa-b@test.local')
on conflict (id) do nothing;

insert into public.profiles (id, role_id, display_name) values
  ('11111111-1111-1111-1111-111111111111', 'STUDENT', 'Siswa A'),
  ('22222222-2222-2222-2222-222222222222', 'STUDENT', 'Siswa B')
on conflict (id) do nothing;

-- Data uji via service role: 1 pelajaran, 1 pengumuman terbit, bookmark & status baca milik A
set role service_role;
insert into public.lessons (id, module_id, title, is_published)
select 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', m.id, 'Lesson Uji Bookmark', true
from public.modules m limit 1
on conflict (id) do nothing;
insert into public.announcements (id, title, body, is_published, published_at)
values ('cccccccc-cccc-cccc-cccc-cccccccccccc', 'Pengumuman Uji', 'Isi pengumuman uji.', true, now())
on conflict (id) do nothing;
insert into public.user_bookmarks (user_id, lesson_id)
values ('11111111-1111-1111-1111-111111111111', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb')
on conflict (user_id, lesson_id) do nothing;
insert into public.announcement_reads (user_id, announcement_id)
values ('11111111-1111-1111-1111-111111111111', 'cccccccc-cccc-cccc-cccc-cccccccccccc')
on conflict (user_id, announcement_id) do nothing;
reset role;

-- 1) Siswa A melihat bookmark miliknya sendiri
set role authenticated;
set local test.uid = '11111111-1111-1111-1111-111111111111';
do $$ begin
  if not exists (select 1 from public.user_bookmarks where user_id = '11111111-1111-1111-1111-111111111111') then
    raise exception 'GAGAL-B1: A tidak bisa membaca bookmark miliknya';
  end if;
end $$;

-- 2) Siswa B TIDAK melihat bookmark A
set local test.uid = '22222222-2222-2222-2222-222222222222';
do $$ begin
  if exists (select 1 from public.user_bookmarks) then
    raise exception 'GAGAL-B2: B bisa melihat bookmark pengguna lain';
  end if;
end $$;

-- 3) Siswa B tidak bisa membuat bookmark atas nama A (with check)
do $$ begin
  begin
    insert into public.user_bookmarks (user_id, lesson_id)
    values ('11111111-1111-1111-1111-111111111111', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb');
    raise exception 'GAGAL-B3: B berhasil insert bookmark atas nama A';
  exception when insufficient_privilege or check_violation then
    null; -- ditolak RLS: sesuai harapan
  end;
end $$;

-- 4) Status baca: A punya 1 baris terbaca; B punya 0
set local test.uid = '11111111-1111-1111-1111-111111111111';
do $$ begin
  if (select count(*) from public.announcement_reads) <> 1 then
    raise exception 'GAGAL-R1: A tidak melihat status bacanya sendiri';
  end if;
end $$;
set local test.uid = '22222222-2222-2222-2222-222222222222';
do $$ begin
  if exists (select 1 from public.announcement_reads) then
    raise exception 'GAGAL-R2: B bisa melihat status baca pengguna lain';
  end if;
end $$;

-- 5) Anon tidak bisa membaca kedua tabel
set role anon;
set local test.uid = '';
do $$ begin
  if exists (select 1 from public.user_bookmarks) then
    raise exception 'GAGAL-B4: anon bisa membaca bookmark';
  end if;
  if exists (select 1 from public.announcement_reads) then
    raise exception 'GAGAL-R3: anon bisa membaca status baca';
  end if;
end $$;

-- Bersih-bersih data uji
set role service_role;
delete from public.user_bookmarks where lesson_id = 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb';
delete from public.announcement_reads where announcement_id = 'cccccccc-cccc-cccc-cccc-cccccccccccc';
delete from public.announcements where id = 'cccccccc-cccc-cccc-cccc-cccccccccccc';
delete from public.lessons where id = 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb';
reset role;

select 'RLS-FEATURES-OK' as hasil;
