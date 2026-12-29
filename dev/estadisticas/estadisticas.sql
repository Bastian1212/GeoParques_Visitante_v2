-- Estadísticas de uso en Supabase: cuánta gente entra a la app y revisa los senderos.
-- Se corre una vez en el SQL Editor, después de dev/narracion/senderos.sql. Se puede repetir: no borra datos.
--
-- Qué se guarda: qué hizo, en qué sendero, el día y un código al azar que el teléfono cambia cada día.
-- Nunca nombre, correo, ubicación ni datos del teléfono.
--
-- Quién puede hacer qué:
--   · la app (anon) solo AGREGA registros: no puede leerlos, cambiarlos ni borrarlos;
--   · los resúmenes se miran en el panel de Supabase (Table Editor o SQL Editor).
-- La clave de la app es pública, así que alguien con malas intenciones podría inventar registros:
-- sirven para conocer el uso, no como conteo oficial.

begin;

create table if not exists public.estadisticas (
  id         bigint generated always as identity primary key,
  creado_en  timestamptz not null default now(),
  dia        date not null default (now() at time zone 'America/Santiago')::date,
  evento     text not null check (evento in ('ingreso', 'ver', 'comenzar', 'terminar')),
  sendero_id text references public.senderos (_id),
  visitante  uuid not null,
  -- Entrar a la app no es de ningún sendero; lo demás, siempre de uno.
  check ((evento = 'ingreso') = (sendero_id is null)),
  -- Cada persona cuenta una vez por día aunque abra lo mismo varias veces.
  unique nulls not distinct (visitante, evento, sendero_id)
);

create index if not exists estadisticas_dia on public.estadisticas (dia);
create index if not exists estadisticas_sendero on public.estadisticas (sendero_id);

comment on table public.estadisticas is 'Uso anónimo de GeoParques. `visitante` es un código al azar que cambia cada día.';

-- Dos barreras independientes: permisos por columna (la fecha la pone el servidor) y filas (RLS).
alter table public.estadisticas enable row level security;
revoke all on table public.estadisticas from public, anon, authenticated;
grant insert (evento, sendero_id, visitante) on table public.estadisticas to anon, authenticated;

drop policy if exists "La app agrega registros" on public.estadisticas;
create policy "La app agrega registros" on public.estadisticas
  for insert to anon, authenticated
  with check (sendero_id is null or exists (select 1 from public.senderos s where s._id = sendero_id and s.publicado));
-- Sin políticas de select, update ni delete: con RLS activo, quedan negadas.

-- Resúmenes. `security_invoker`: respetan los permisos de quien mira, no los de quien los creó.
create or replace view public.estadisticas_por_dia with (security_invoker = true) as
select dia,
       count(distinct visitante) filter (where evento = 'ingreso')  as personas_en_la_app,
       count(distinct visitante) filter (where evento = 'ver')      as personas_que_vieron_senderos,
       count(distinct visitante) filter (where evento = 'comenzar') as personas_que_comenzaron,
       count(distinct visitante) filter (where evento = 'terminar') as personas_que_terminaron
from public.estadisticas
group by dia
order by dia desc;

create or replace view public.estadisticas_por_sendero with (security_invoker = true) as
select s.name as sendero,
       count(*) filter (where e.evento = 'ver')      as lo_vieron,
       count(*) filter (where e.evento = 'comenzar') as lo_comenzaron,
       count(*) filter (where e.evento = 'terminar') as lo_terminaron,
       max(e.dia) as ultimo_dia
from public.senderos s
left join public.estadisticas e on e.sendero_id = s._id
group by s._id, s.name
order by lo_vieron desc;

revoke all on table public.estadisticas_por_dia, public.estadisticas_por_sendero from public, anon, authenticated;

commit;

-- La API REST se entera de la tabla nueva de inmediato.
notify pgrst, 'reload schema';

-- Revisión: rls debe decir true, y anon y authenticated solo INSERT en tres columnas.
select 'rls activo' as revision, relrowsecurity::text as valor from pg_class where oid = 'public.estadisticas'::regclass
union all
select 'puede ' || grantee, string_agg(privilege_type || ' ' || column_name, ', ' order by column_name)
from information_schema.column_privileges
where table_schema = 'public' and table_name like 'estadisticas%' and grantee in ('anon', 'authenticated') group by grantee;
