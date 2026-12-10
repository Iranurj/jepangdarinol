-- Uji akses RLS (jalankan setelah 00_stub_auth.sql, migrasi 0001, 0002, dan seed).
-- Setiap blok DO melempar exception bila harapan dilanggar; akhir berkas mencetak RLS-TESTS-OK.
\set ON_ERROR_STOP on

-- Pengguna uji
insert into auth.users (id, email) values
  ('11111111-1111-1111-1111-111111111111', 'siswa-a@test.local'),
  ('22222222-2222-2222-2222-222222222222', 'siswa-b@test.local'),
  ('99999999-9999-9999-9999-999999999999', 'admin@test.local')
on conflict (id) do nothing;

insert into public.profiles (id, role_id, display_name) values
  ('11111111-1111-1111-1111-111111111111', 'STUDENT', 'Siswa A'),
  ('22222222-2222-2222-2222-222222222222', 'STUDENT', 'Siswa B'),
  ('99999999-9999-9999-9999-999999999999', 'ADMIN', 'Admin')
on conflict (id) do nothing;

-- Buat satu lesson uji terbit + satu progres milik A (service role, menembus RLS)
set role service_role;
insert into public.lessons (id, module_id, title, is_published)
select 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', m.id, 'Lesson Uji', true
from public.modules m limit 1
on conflict (id) do nothing;
insert into public.lesson_progress (user_id, lesson_id, status)
values ('11111111-1111-1111-1111-111111111111', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'completed')
on conflict (user_id, lesson_id) do nothing;
reset role;

-- 1) Anon boleh membaca kursus terbit
set role anon;
set local test.uid = '';
do $$ begin
  if not exists (select 1 from public.courses where slug = 'jepang-dari-nol') then
    raise exception 'GAGAL-1: anon tidak bisa membaca kursus terbit';
  end if;
end $$;

-- 2) Anon TIDAK boleh membaca profiles
do $$ begin
  if exists (select 1 from public.profiles) then
    raise exception 'GAGAL-2: anon bisa membaca profiles';
  end if;
end $$;
reset role;

-- 3) Siswa B tidak boleh melihat progres Siswa A
set role authenticated;
set local test.uid = '22222222-2222-2222-2222-222222222222';
do $$ begin
  if exists (select 1 from public.lesson_progress
             where user_id = '11111111-1111-1111-1111-111111111111') then
    raise exception 'GAGAL-3: siswa B melihat progres siswa A';
  end if;
end $$;

-- 4) Siswa tidak boleh membuat pembayaran (tulis hanya service role)
do $$ begin
  begin
    insert into public.payments (user_id, plan_id, provider, amount_idr)
    select '22222222-2222-2222-2222-222222222222', id, 'uji', 149000
    from public.subscription_plans limit 1;
    raise exception 'GAGAL-4: siswa berhasil menulis payments';
  exception when insufficient_privilege or others then
    if sqlerrm like 'GAGAL-4%' then raise; end if;
    null; -- ditolak RLS = sesuai harapan
  end;
end $$;

-- 5) Siswa tidak bisa menaikkan role sendiri
do $$ begin
  begin
    update public.profiles set role_id = 'ADMIN'
    where id = '22222222-2222-2222-2222-222222222222';
    if (select role_id from public.profiles where id = '22222222-2222-2222-2222-222222222222') = 'ADMIN' then
      raise exception 'GAGAL-5: siswa menaikkan role sendiri';
    end if;
  exception when others then
    if sqlerrm like 'GAGAL-5%' then raise; end if;
    null;
  end;
end $$;
reset role;

-- 6) audit_logs: siswa melihat 0 baris, admin melihat isinya
set role service_role;
insert into public.audit_logs (actor_id, action, entity, entity_id)
values ('99999999-9999-9999-9999-999999999999', 'TEST', 'ujian', 'rls');
reset role;

set role authenticated;
set local test.uid = '22222222-2222-2222-2222-222222222222';
do $$ begin
  if (select count(*) from public.audit_logs) <> 0 then
    raise exception 'GAGAL-6a: siswa bisa membaca audit_logs';
  end if;
end $$;
reset role;

set role authenticated;
set local test.uid = '99999999-9999-9999-9999-999999999999';
do $$ begin
  if (select count(*) from public.audit_logs) < 1 then
    raise exception 'GAGAL-6b: admin tidak bisa membaca audit_logs';
  end if;
end $$;
reset role;

select 'RLS-TESTS-OK' as hasil;
