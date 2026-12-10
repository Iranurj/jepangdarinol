-- Uji perilaku RLS di proyek Supabase ASLI (jalankan di SQL Editor sebagai postgres).
-- Membuat 3 pengguna uji (trigger handle_new_user membuat profiles otomatis),
-- menyamar sebagai tiap pengguna via role authenticated + request.jwt.claims,
-- memeriksa 6 skenario, lalu membersihkan semua data uji.
-- Hasil akhir yang diharapkan: satu baris 'LIVE-RLS-OK'.
-- Bila skenario gagal, blok DO melempar exception 'GAGAL-n' dan seluruh skrip berhenti.

-- ===== Persiapan (postgres, menembus RLS) =====
insert into auth.users (id, instance_id, aud, role, email, encrypted_password, email_confirmed_at, created_at, updated_at)
values
  ('a1111111-1111-1111-1111-111111111111', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'uji-a@jdn.local', '', now(), now(), now()),
  ('b2222222-2222-2222-2222-222222222222', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'uji-b@jdn.local', '', now(), now(), now()),
  ('c9999999-9999-9999-9999-999999999999', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'uji-admin@jdn.local', '', now(), now(), now())
on conflict (id) do nothing;

update public.profiles set role_id = 'ADMIN'
where id = 'c9999999-9999-9999-9999-999999999999';

insert into public.lessons (id, module_id, title, is_published)
select 'd4444444-4444-4444-4444-444444444444', m.id, 'Lesson Uji Live', true
from public.modules m order by m.sort_order limit 1
on conflict (id) do nothing;

insert into public.lesson_progress (user_id, lesson_id, status)
values ('a1111111-1111-1111-1111-111111111111', 'd4444444-4444-4444-4444-444444444444', 'completed')
on conflict (user_id, lesson_id) do nothing;

insert into public.audit_logs (actor_id, action, entity, entity_id)
values ('c9999999-9999-9999-9999-999999999999', 'LIVE_TEST', 'ujian', 'rls-live');

-- ===== T1: anon membaca kursus terbit, TIDAK membaca profiles =====
set local role anon;
select set_config('request.jwt.claims', '{}', true);
do $$ begin
  if not exists (select 1 from public.courses where slug = 'jepang-dari-nol') then
    raise exception 'GAGAL-1a: anon tidak bisa membaca kursus terbit';
  end if;
  if exists (select 1 from public.profiles) then
    raise exception 'GAGAL-1b: anon bisa membaca profiles';
  end if;
end $$;
reset role;

-- ===== T2 & T3 & T4: Siswa B =====
set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"b2222222-2222-2222-2222-222222222222","role":"authenticated"}', true);
do $$ begin
  if exists (select 1 from public.lesson_progress
             where user_id = 'a1111111-1111-1111-1111-111111111111') then
    raise exception 'GAGAL-2: siswa B melihat progres siswa A';
  end if;
end $$;
do $$ begin
  begin
    insert into public.payments (user_id, plan_id, provider, amount_idr)
    select 'b2222222-2222-2222-2222-222222222222', id, 'uji', 149000
    from public.subscription_plans limit 1;
    raise exception 'GAGAL-3: siswa berhasil menulis payments';
  exception when others then
    if sqlerrm like 'GAGAL-3%' then raise; end if;
  end;
end $$;
do $$ begin
  begin
    update public.profiles set role_id = 'ADMIN'
    where id = 'b2222222-2222-2222-2222-222222222222';
    if (select role_id from public.profiles where id = 'b2222222-2222-2222-2222-222222222222') = 'ADMIN' then
      raise exception 'GAGAL-4: siswa menaikkan role sendiri';
    end if;
  exception when others then
    if sqlerrm like 'GAGAL-4%' then raise; end if;
  end;
end $$;
-- ===== T5a: siswa tidak membaca audit_logs =====
do $$ begin
  if (select count(*) from public.audit_logs) <> 0 then
    raise exception 'GAGAL-5a: siswa bisa membaca audit_logs';
  end if;
end $$;
reset role;

-- ===== T6: Siswa A membaca progresnya sendiri =====
set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"a1111111-1111-1111-1111-111111111111","role":"authenticated"}', true);
do $$ begin
  if not exists (select 1 from public.lesson_progress
                 where user_id = 'a1111111-1111-1111-1111-111111111111') then
    raise exception 'GAGAL-6: siswa A tidak bisa membaca progres sendiri';
  end if;
end $$;
reset role;

-- ===== T5b: Admin membaca audit_logs =====
set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"c9999999-9999-9999-9999-999999999999","role":"authenticated"}', true);
do $$ begin
  if (select count(*) from public.audit_logs) < 1 then
    raise exception 'GAGAL-5b: admin tidak bisa membaca audit_logs';
  end if;
end $$;
reset role;

-- ===== Pembersihan =====
delete from public.audit_logs where entity = 'ujian' and entity_id = 'rls-live';
delete from public.lessons where id = 'd4444444-4444-4444-4444-444444444444';
delete from auth.users where id in (
  'a1111111-1111-1111-1111-111111111111',
  'b2222222-2222-2222-2222-222222222222',
  'c9999999-9999-9999-9999-999999999999'
);

select 'LIVE-RLS-OK' as hasil;
