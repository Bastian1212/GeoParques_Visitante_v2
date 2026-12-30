-- Copia diaria de GeoApi (G02) al espejo, hecha por la misma base de datos: sin claves ni direcciones
-- públicas que alguien pueda llamar. Se corre una vez, después de espejo.sql. Se puede repetir.
--
-- Cada hora revisa si la copia tiene más de 20 horas; si no, no hace nada. Así, si G02 está caído,
-- vuelve a intentar a la hora siguiente. Se copian las 7 listas o ninguna.
--
-- Ver cómo ha ido:  select start_time, status, return_message from cron.job_run_details order by start_time desc limit 10;
-- Copiar ahora:     select privado.copiar_espejo_g02(true);
-- Detenerla:        select cron.unschedule('copiar-espejo-g02');

create extension if not exists pg_cron;
create extension if not exists http with schema extensions;

-- Un esquema que la API REST no publica.
create schema if not exists privado;
revoke all on schema privado from public, anon, authenticated;

create or replace function privado.copiar_espejo_g02(forzar boolean default false) returns text
language plpgsql set search_path = '' as $$
declare
  g02      constant text := 'https://geoparques.robleaustral.cl/geo-recursos';
  copias   constant text := 'https://ycgoxyzycftctzlvltrq.supabase.co/storage/v1/object/public/fotos-especies/';
  recursos constant text[] := array['arboles', 'arboles-habilitados', 'fichas', 'ficha-informativa-habilitados', 'viewpointcard', 'totems', 'senderos'];
  nuevas   jsonb := '{}';
  recurso_ text;
  estado   integer;
  cuerpo   text;
  lista    jsonb;
  antes    integer;
  foto     text;
begin
  if not forzar and (select count(*) = 7 and min(e.actualizado_en) > now() - interval '20 hours' from public.espejo_g02 e) then
    return 'al día';
  end if;

  -- 7 consultas de 15 s como máximo caben en los 2 minutos que permite la base.
  perform extensions.http_set_curlopt('CURLOPT_TIMEOUT', '15');
  foreach recurso_ in array recursos loop
    select r.status, r.content into estado, cuerpo from extensions.http_get(g02 || '/api/' || recurso_) r;
    if estado is distinct from 200 then raise exception 'G02 respondió % en /%', estado, recurso_; end if;
    lista := cuerpo::jsonb -> 'data';
    -- Una respuesta rara nunca reemplaza a una copia buena.
    if (cuerpo::jsonb -> 'status') is distinct from 'true'::jsonb or jsonb_typeof(lista) is distinct from 'array'
       or exists (select 1 from jsonb_array_elements(lista) d where jsonb_typeof(d -> '_id') is distinct from 'string')
       or (jsonb_array_length(lista) = 0 and recurso_ in ('arboles', 'arboles-habilitados', 'fichas')) then
      raise exception 'G02 no entregó una lista válida en /%', recurso_;
    end if;
    select jsonb_array_length(e.datos) into antes from public.espejo_g02 e where e.recurso = recurso_;
    if jsonb_array_length(lista) < antes / 2.0 then
      raise exception '% bajó de % a % registros: si es correcto, usa dev/espejo/copiar.ts --permitir-menos', recurso_, antes, jsonb_array_length(lista);
    end if;
    -- G02 inventa estos _id en cada consulta: guardarlos haría parecer que las fichas cambian a diario y
    -- gastaría la versión anterior. La app no los usa.
    if recurso_ = 'fichas' then
      select jsonb_agg(d #- '{taxonomy,_id}' #- '{conservationStatus,_id}' order by orden) into lista from jsonb_array_elements(lista) with ordinality x(d, orden);
    end if;
    nuevas := nuevas || jsonb_build_object(recurso_, lista);
  end loop;

  -- Fotos del disco de G02 que ya tienen copia (dev/espejo/fotos.ts). Las nuevas las sube copiar.ts.
  cuerpo := nuevas::text;
  for foto in select o.name from storage.objects o where o.bucket_id = 'fotos-especies' and o.name like 'g02/%' loop
    cuerpo := replace(cuerpo, '"' || g02 || '/api/image/' || substr(foto, 5) || '"', '"' || copias || foto || '"');
  end loop;

  insert into public.espejo_g02 (recurso, datos, actualizado_en)
  select n.key, n.value, now() from jsonb_each(cuerpo::jsonb) n
  on conflict (recurso) do update set datos = excluded.datos, actualizado_en = excluded.actualizado_en;

  return format('copiado; fotos sin copia: %s', (length(cuerpo) - length(replace(cuerpo, g02 || '/api/image/', ''))) / length(g02 || '/api/image/'));
end $$;
revoke all on function privado.copiar_espejo_g02(boolean) from public, anon, authenticated;

select cron.schedule('copiar-espejo-g02', '17 * * * *', 'select privado.copiar_espejo_g02()');
