-- Migrasi 0003 — Profil otomatis saat pengguna mendaftar (Phase 3)
-- Setiap baris baru di auth.users dibuatkan baris public.profiles
-- dengan role default STUDENT. Nama tampilan diambil dari metadata
-- pendaftaran (raw_user_meta_data ->> 'display_name') bila tersedia.

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, role_id, display_name)
  values (
    new.id,
    'STUDENT',
    nullif(new.raw_user_meta_data ->> 'display_name', '')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Fungsi ini hanya dipanggil trigger; jangan diekspos sebagai RPC publik.
revoke execute on function public.handle_new_user() from public, anon, authenticated;
