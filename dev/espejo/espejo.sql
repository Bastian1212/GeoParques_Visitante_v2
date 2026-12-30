-- Espejo de GeoApi (G02) en Supabase: lo que la app lee cuando el servidor no responde.
-- Se corre una vez, antes de dev/espejo/copiar.ts. Se puede repetir: no borra ni pisa datos.
--
-- Cada fila guarda en `datos` la lista tal como la entrega una consulta GET de G02.
-- Quién puede hacer qué:
--   · la app (anon) solo LEE recurso, datos y actualizado_en;
--   · escribir exige la clave de servicio, que solo usa dev/espejo/copiar.ts.

begin;

create table if not exists public.espejo_g02 (
  recurso        text primary key check (recurso in ('arboles', 'arboles-habilitados', 'fichas', 'ficha-informativa-habilitados', 'viewpointcard', 'totems', 'senderos')),
  datos          jsonb not null check (jsonb_typeof(datos) = 'array'),
  -- La última versión distinta, por si en G02 se borra o daña algo y la copia lo repite.
  anterior       jsonb,
  actualizado_en timestamptz not null default now()
);

comment on table public.espejo_g02 is 'Copia de solo lectura de GeoApi (G02) para cuando el servidor no responde.';

create or replace function public.espejo_g02_guardar_anterior() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.anterior := case when new.datos is distinct from old.datos then old.datos else old.anterior end;
  return new;
end $$;
revoke all on function public.espejo_g02_guardar_anterior() from public, anon, authenticated;

create or replace trigger espejo_g02_anterior before update on public.espejo_g02
  for each row execute function public.espejo_g02_guardar_anterior();

-- Dos barreras independientes: permisos por columna y filas visibles (RLS).
alter table public.espejo_g02 enable row level security;
revoke all on table public.espejo_g02 from public, anon, authenticated;
grant select (recurso, datos, actualizado_en) on table public.espejo_g02 to anon, authenticated;
grant select, insert, update on table public.espejo_g02 to service_role;

drop policy if exists "Lectura del espejo" on public.espejo_g02;
create policy "Lectura del espejo" on public.espejo_g02 for select to anon, authenticated using (true);
-- Sin políticas de insert, update ni delete: con RLS activo, quedan negadas.

commit;

-- La API REST se entera de la tabla nueva de inmediato.
notify pgrst, 'reload schema';
