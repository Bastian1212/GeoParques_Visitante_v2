-- Rutas narradas en Supabase: tabla `senderos` y bucket público `audios-rutas`.
-- Se corre una vez en el SQL Editor del proyecto. Se puede repetir: no borra ni pisa datos.
--
-- Quién puede hacer qué:
--   · la app (anon) solo LEE los senderos con publicado = true y descarga los MP3;
--   · escribir exige la clave de servicio, que solo usa dev/narracion/publicar.ts.

begin;

create table if not exists public.senderos (
  _id          text primary key check (_id ~ '^[0-9a-f]{24}$'),
  name         text not null check (btrim(name) <> ''),
  description  text,
  difficulty   text,
  distance     jsonb,
  duration     jsonb,
  translations jsonb,
  path         jsonb not null check (path ->> 'type' = 'LineString'),
  stops        jsonb not null check (jsonb_typeof(stops) = 'array'),
  interludes   jsonb not null default '[]'::jsonb check (jsonb_typeof(interludes) = 'array'),
  publicado    boolean not null default false,
  updated_at   timestamptz not null default now()
);

comment on table public.senderos is 'Rutas narradas de GeoParques. La app solo ve las que tienen publicado = true.';

-- Dos barreras independientes: permisos de la tabla y filas visibles (RLS).
alter table public.senderos enable row level security;
revoke all on table public.senderos from public, anon, authenticated;
grant select on table public.senderos to anon, authenticated;
grant select, insert, update, delete on table public.senderos to service_role;

drop policy if exists "Lectura de senderos publicados" on public.senderos;
create policy "Lectura de senderos publicados" on public.senderos
  for select to anon, authenticated using (publicado);
-- Sin políticas de insert, update ni delete: con RLS activo, quedan negadas.

-- Bucket público: cualquiera con la URL descarga. No se crean políticas en storage.objects, así que
-- subir, reemplazar, borrar o listar exige la clave de servicio.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('audios-rutas', 'audios-rutas', true, 10485760, array['audio/mpeg'])
on conflict (id) do update
  set public = excluded.public, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

commit;

-- La API REST se entera de la tabla nueva de inmediato.
notify pgrst, 'reload schema';

-- Revisión: la primera fila debe decir true; la segunda, solo SELECT para anon y authenticated; la
-- tercera lista políticas de Storage que ya existieran: si alguna permite escribir en todos los
-- buckets, también alcanza a este.
select 'rls activo' as revision, relrowsecurity::text as valor from pg_class where oid = 'public.senderos'::regclass
union all
select 'permisos ' || grantee, string_agg(privilege_type, ', ' order by privilege_type)
from information_schema.role_table_grants
where table_schema = 'public' and table_name = 'senderos' and grantee in ('anon', 'authenticated') group by grantee
union all
select 'política de storage: ' || policyname, cmd from pg_policies where schemaname = 'storage' and tablename = 'objects';
