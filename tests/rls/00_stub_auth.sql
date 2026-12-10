-- Rintisan skema auth untuk pengujian LOKAL di PostgreSQL polos.
-- Di Supabase asli, skema auth sudah disediakan platform — JANGAN jalankan berkas ini di Supabase.
-- auth.uid() membaca GUC 'test.uid' agar pengujian dapat berganti pengguna.
create schema if not exists auth;

create table if not exists auth.users (
  id uuid primary key,
  email text
);

create or replace function auth.uid()
returns uuid language sql stable as $$
  select nullif(current_setting('test.uid', true), '')::uuid
$$;

create or replace function auth.role()
returns text language sql stable as $$
  select case when auth.uid() is null then 'anon' else 'authenticated' end
$$;

-- Peran database peniru peran Supabase
do $$ begin
  if not exists (select from pg_roles where rolname = 'anon') then
    create role anon nologin;
  end if;
  if not exists (select from pg_roles where rolname = 'authenticated') then
    create role authenticated nologin;
  end if;
  if not exists (select from pg_roles where rolname = 'service_role') then
    create role service_role nologin bypassrls;
  end if;
end $$;

grant usage on schema public to anon, authenticated, service_role;
grant all on all tables in schema public to anon, authenticated, service_role;
grant all on all sequences in schema public to anon, authenticated, service_role;
