// Sube los MP3 y los senderos con sus relatos a Supabase. Por defecto SOLO SIMULA y no se conecta.
//
//   node dev/narracion/publicar.ts                          # simulación
//   node dev/narracion/publicar.ts --ejecutar               # sube todo como BORRADOR (la app no lo ve)
//   node dev/narracion/publicar.ts --publicar --ejecutar    # lo deja visible en la app
//   node dev/narracion/publicar.ts --despublicar --ejecutar # lo oculta sin borrar nada
//   node dev/narracion/publicar.ts --jardin --ejecutar      # solo las voces de jardin.json; no toca los senderos
//
// Antes hay que correr dev/narracion/senderos.sql en ese proyecto de Supabase. La clave de servicio se
// lee de dev/fotos/subida.env, nunca se imprime y jamás debe ir en el frontend.
import { existsSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { isDeepStrictEqual, parseArgs, parseEnv } from 'node:util';
import { RAIZ, archivoDe, claveDe, componerSenderos, leerRegistro, piezasDe, piezasDelJardin, servidor, sha256, type Audio, type Sendero } from './comun.ts';
import { paraPantalla } from './pantalla.ts';

const { values } = parseArgs({
  options: {
    ejecutar: { type: 'boolean', default: false },
    publicar: { type: 'boolean', default: false },
    despublicar: { type: 'boolean', default: false },
    jardin: { type: 'boolean', default: false },
    'permitir-faltantes': { type: 'boolean', default: false },
    credenciales: { type: 'string', default: join(RAIZ, 'dev/fotos/subida.env') },
    senderos: { type: 'string', default: join(RAIZ, 'dev/mock-api/fixtures/senderos.local.json') },
    relatos: { type: 'string', default: join(import.meta.dirname, 'relatos.json') },
    historia: { type: 'string', default: join(import.meta.dirname, 'historia.json') },
    salida: { type: 'string', default: join(import.meta.dirname, 'salida') },
  },
});

const BUCKET = 'audios-rutas';
const COLUMNAS = ['_id', 'name', 'description', 'difficulty', 'distance', 'duration', 'translations', 'path', 'stops', 'interludes'];

function leerCredenciales(): { url: string; clave: string } {
  const ruta = resolve(values.credenciales);
  if (!existsSync(ruta)) throw new Error(`No existe ${ruta} (ver dev/fotos/subida.env.example).`);
  const { SUPABASE_URL = '', SUPABASE_SERVICE_ROLE_KEY: clave = '' } = parseEnv(readFileSync(ruta, 'utf8'));
  if (!SUPABASE_URL || !clave) throw new Error(`Faltan SUPABASE_URL o SUPABASE_SERVICE_ROLE_KEY en ${ruta}.`);
  return { url: servidor(SUPABASE_URL, /^https:\/\/[a-z0-9-]+\.supabase\.co$/, 'SUPABASE_URL'), clave };
}

async function principal(): Promise<void> {
  if (values.publicar && values.despublicar) throw new Error('Elige --publicar o --despublicar, no los dos.');
  if (values.jardin && (values.publicar || values.despublicar)) throw new Error('--jardin solo sube voces: no va con --publicar ni --despublicar.');
  const salida = resolve(values.salida);
  const senderos = values.jardin ? [] : componerSenderos({ senderos: resolve(values.senderos), relatos: resolve(values.relatos), historia: resolve(values.historia) });

  // 1. Audios vigentes: solo valen si se generaron con el texto de hoy y el archivo sigue intacto.
  const registro = leerRegistro(salida);
  const audios = new Map<string, { archivo: string; datos: Uint8Array<ArrayBuffer> }>();
  const faltan: string[] = [];
  for (const pieza of values.jardin ? piezasDelJardin(join(import.meta.dirname, 'jardin.json')) : piezasDe(senderos)) {
    const archivo = registro.vigentes[claveDe(pieza)];
    const anotado = archivo ? registro.audios[archivo] : undefined;
    const ruta = join(salida, archivo ?? '');
    if (!anotado) faltan.push(`${claveDe(pieza)}  sin generar  ${pieza.nombre}`);
    else if (archivoDe(pieza, anotado) !== archivo) faltan.push(`${claveDe(pieza)}  el texto cambió después de grabarlo  ${pieza.nombre}`);
    else if (!existsSync(ruta)) faltan.push(`${claveDe(pieza)}  no está el archivo  ${pieza.nombre}`);
    else {
      const datos = new Uint8Array(readFileSync(ruta));
      if (sha256(datos) !== anotado.sha256) faltan.push(`${claveDe(pieza)}  el archivo está dañado  ${pieza.nombre}`);
      else audios.set(claveDe(pieza), { archivo, datos });
    }
  }
  const megas = [...audios.values()].reduce((total, { datos }) => total + datos.length, 0) / 1e6;
  const destino = values.publicar ? 'PUBLICADOS (visibles en la app)' : values.despublicar ? 'OCULTOS' : 'BORRADOR (la app no los ve)';
  console.log(`${values.ejecutar ? 'SUBIENDO' : 'SIMULACIÓN (no se conecta)'}: ${values.jardin ? 'la historia del jardín' : `${senderos.length} senderos como ${destino}`}, ${audios.size} audios (${megas.toFixed(1)} MB).`);
  for (const s of senderos) console.log(`  · ${s.name}: ${s.stops.length} paradas, ${s.interludes.length} relatos entre paradas`);
  if (faltan.length) {
    console.log(`Faltan ${faltan.length} audios (ahí la app lee con la voz del teléfono):`);
    for (const f of faltan) console.log(`  ! ${f}`);
    if ((values.publicar || values.jardin) && !values['permitir-faltantes']) throw new Error('No se publica con audios pendientes. Genera los que faltan o agrega --permitir-faltantes.');
  }
  if (!values.ejecutar) { console.log('Para hacerlo: repite el comando con --ejecutar.'); return; }

  const { url, clave } = leerCredenciales();
  console.log(`Proyecto: ${url}`);
  const pedir = async (ruta: string, opciones: RequestInit = {}, aceptados: number[] = []) => {
    const respuesta = await fetch(`${url}${ruta}`, {
      ...opciones,
      // Las claves nuevas (sb_secret_…) no son JWT y van solo en apikey; las antiguas, en los dos.
      headers: { ...opciones.headers, apikey: clave, ...(clave.startsWith('sb_') ? {} : { Authorization: `Bearer ${clave}` }) },
      redirect: 'error',
      signal: AbortSignal.timeout(120_000),
    });
    if (!respuesta.ok && !aceptados.includes(respuesta.status)) {
      const motivo = (await respuesta.text()).replaceAll(clave, '•••').slice(0, 300);
      const pista = respuesta.status === 404 && ruta.startsWith('/rest') ? ' ¿Ya corriste dev/narracion/senderos.sql en este proyecto?' : '';
      throw new Error(`Supabase respondió ${respuesta.status} en ${ruta.split('?')[0]}: ${motivo}${pista}`);
    }
    return respuesta;
  };

  // 2. Estado actual. También confirma que la tabla y el bucket existen antes de subir nada.
  const ids = `_id=in.(${senderos.map((s) => s._id).join(',')})`;
  const actuales = values.jardin ? [] : await (await pedir(`/rest/v1/senderos?select=_id,publicado&${ids}`)).json() as { _id: string; publicado: boolean }[];
  await pedir(`/storage/v1/bucket/${BUCKET}`);
  if (!values.publicar && !values.despublicar && actuales.some((s) => s.publicado)) {
    throw new Error('Estos senderos ya están publicados y un borrador los sacaría de la app. Usa --publicar para actualizarlos o --despublicar para ocultarlos.');
  }

  // 3. Audios primero: ningún sendero queda apuntando a un MP3 que no existe.
  const urlDe = (archivo: string) => `${url}/storage/v1/object/public/${BUCKET}/${archivo}`;
  const pesoPublicado = async (archivo: string) => {
    const r = await fetch(urlDe(archivo), { method: 'HEAD', redirect: 'error', signal: AbortSignal.timeout(30_000) });
    return r.ok && r.headers.get('content-type')?.startsWith('audio/mpeg') ? Number(r.headers.get('content-length')) : -1;
  };
  let subidos = 0;
  for (const { archivo, datos } of audios.values()) {
    if (await pesoPublicado(archivo) === datos.length) continue;
    await pedir(`/storage/v1/object/${BUCKET}/${archivo}`, { method: 'POST', headers: { 'Content-Type': 'audio/mpeg', 'x-upsert': 'true', 'Cache-Control': 'max-age=31536000' }, body: datos });
    subidos += 1;
    console.log(`  ✓ ${archivo}`);
  }
  console.log(`Audios: ${subidos} subidos, ${audios.size - subidos} ya estaban.`);
  if (values.jardin) {
    for (const { archivo, datos } of audios.values()) if (await pesoPublicado(archivo) !== datos.length) throw new Error(`${archivo} no se puede descargar.`);
    console.log(`✓ Verificado: ${audios.size} audios descargables. Los senderos no se tocaron.`);
    return;
  }

  // 4. Senderos, en una sola petición: quedan todos o ninguno.
  const conAudio = <T extends { _id: string }>(texto: T): T & { audio?: Audio } => {
    const [es, en] = (['es', 'en'] as const).map((idioma) => audios.get(claveDe({ idioma, _id: texto._id }))?.archivo);
    return es || en ? { ...texto, audio: { ...(es && { es: urlDe(es) }), ...(en && { en: urlDe(en) }) } } : texto;
  };
  const filas = paraPantalla(senderos).map((s: Sendero): Record<string, unknown> => {
    const completo: Record<string, unknown> = { ...s, stops: s.stops.map(conAudio), interludes: s.interludes.map(conAudio) };
    return { ...Object.fromEntries(COLUMNAS.map((c) => [c, completo[c] ?? null])), publicado: values.publicar, updated_at: new Date().toISOString() };
  });
  await pedir('/rest/v1/senderos?on_conflict=_id', { method: 'POST', headers: { 'Content-Type': 'application/json', Prefer: 'resolution=merge-duplicates,return=minimal' }, body: JSON.stringify(filas) });

  // 5. Verificar leyendo de nuevo.
  const guardados = await (await pedir(`/rest/v1/senderos?select=${[...COLUMNAS, 'publicado'].join(',')}&${ids}`)).json() as Record<string, unknown>[];
  const malos = filas.filter((fila) => {
    const { updated_at: _fecha, ...esperado } = JSON.parse(JSON.stringify(fila)) as Record<string, unknown>;
    return !isDeepStrictEqual(guardados.find((g) => g._id === fila._id), esperado);
  });
  const caidos: string[] = [];
  for (const { archivo, datos } of audios.values()) if (await pesoPublicado(archivo) !== datos.length) caidos.push(archivo);
  if (malos.length || caidos.length) throw new Error(`La verificación falló. Senderos distintos: ${malos.map((m) => m.name).join(', ') || 'ninguno'}. Audios que no se pueden descargar: ${caidos.join(', ') || 'ninguno'}.`);
  console.log(`✓ Verificado: ${filas.length} senderos como ${destino} y ${audios.size} audios descargables.`);
}

try {
  await principal();
} catch (error) {
  const { message, cause } = error as Error;
  console.error(`✗ ${message}${cause instanceof Error ? ` (${cause.message})` : ''}`);
  process.exitCode = 1;
}
