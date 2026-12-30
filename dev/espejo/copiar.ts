// Copia GeoApi (G02) a la tabla `espejo_g02` de Supabase, y las fotos que G02 guarda en su disco a
// Storage (ver fotos.ts). A G02 solo le hace consultas GET.
//
//   node dev/espejo/copiar.ts              # lee G02 y muestra qué copiaría; no escribe nada
//   node dev/espejo/copiar.ts --ejecutar   # copia y después compara dato por dato
//   node dev/espejo/copiar.ts --comparar   # solo compara G02 con el espejo, sin escribir
//
// Antes hay que correr dev/espejo/espejo.sql. La clave de servicio se lee de dev/fotos/subida.env y nunca
// se imprime; la comparación usa la clave publicable, para ver exactamente lo mismo que la app.
import { existsSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { isDeepStrictEqual, parseArgs, parseEnv } from 'node:util';
import { RAIZ, servidor } from '../narracion/comun.ts';
import { BUCKET, conCopias, fotosDeG02, tipoDeImagen } from './fotos.ts';

const { values } = parseArgs({
  options: {
    ejecutar: { type: 'boolean', default: false },
    comparar: { type: 'boolean', default: false },
    'permitir-menos': { type: 'boolean', default: false },
    entorno: { type: 'string', default: join(RAIZ, '.env.production.local') },
    credenciales: { type: 'string', default: join(RAIZ, 'dev/fotos/subida.env') },
  },
});

// Las mismas consultas que hace la app (src/helpers/respaldo/espejo.ts).
const RECURSOS = ['arboles', 'arboles-habilitados', 'fichas', 'ficha-informativa-habilitados', 'viewpointcard', 'totems', 'senderos'];
const SUPABASE = /^https:\/\/[a-z0-9-]+\.supabase\.co$/;
// Sin estas la app no sirve: vacías son una falla. Las demás sí pueden estar vacías en G02.
const NUNCA_VACIOS = new Set(['arboles', 'arboles-habilitados', 'fichas']);
type Lista = { _id: string }[];

function leerEnv(ruta: string): Record<string, string | undefined> {
  if (!existsSync(resolve(ruta))) throw new Error(`No existe ${resolve(ruta)}.`);
  return parseEnv(readFileSync(resolve(ruta), 'utf8'));
}

async function pedirJson(url: string, opciones: RequestInit = {}): Promise<unknown> {
  // Sin redirecciones: podrían llevar la clave a otro servidor.
  const respuesta = await fetch(url, { redirect: 'error', signal: AbortSignal.timeout(30_000), ...opciones });
  const texto = await respuesta.text();
  if (!respuesta.ok) throw new Error(`${new URL(url).host}${new URL(url).pathname} respondió ${respuesta.status}: ${texto.slice(0, 200)}`);
  return texto ? JSON.parse(texto) : null;
}

/**
 * G02 inventa el _id de estos dos campos en cada consulta: guardarlos haría parecer que las fichas cambian
 * a diario y gastaría la versión anterior. La app no los usa. copia-diaria.sql hace lo mismo.
 */
function sinIdsInventados(ficha: Record<string, unknown>): Lista[number] {
  const limpia = structuredClone(ficha) as Lista[number] & Record<string, { _id?: unknown } | undefined>;
  delete limpia.taxonomy?._id;
  delete limpia.conservationStatus?._id;
  return limpia;
}

/** Una respuesta rara nunca se copia. */
function validar(recurso: string, cuerpo: unknown): Lista {
  const { status, data } = (cuerpo ?? {}) as { status?: unknown; data?: unknown };
  if (status !== true || !Array.isArray(data) || (data.length === 0 && NUNCA_VACIOS.has(recurso)) || !data.every((d) => d && typeof d === 'object' && typeof d._id === 'string')) {
    throw new Error(`G02 no entregó una lista válida en /${recurso}: no se copia nada.`);
  }
  return recurso === 'fichas' ? data.map(sinIdsInventados) : data as Lista;
}

async function principal(): Promise<void> {
  const app = leerEnv(values.entorno);
  const g02 = servidor(app.VITE_BACKEND_URL ?? '', /^https:\/\/[a-z0-9.-]+(\/[\w-]+)*$/, 'VITE_BACKEND_URL');
  const url = servidor(app.VITE_SUPABASE_URL ?? '', SUPABASE, 'VITE_SUPABASE_URL');
  const publicable = app.VITE_SUPABASE_PUBLISHABLE_KEY ?? '';
  const comoLaApp = async (recurso: string) => {
    const filas = await pedirJson(`${url}/rest/v1/espejo_g02?select=datos&recurso=eq.${recurso}`, { headers: { apikey: publicable } }) as { datos: Lista }[];
    return filas[0]?.datos;
  };

  // De a una, para no cargar el servidor. Si una falla, no se escribe ninguna.
  const listas = new Map<string, Lista>();
  for (const recurso of RECURSOS) {
    const lista = validar(recurso, await pedirJson(`${g02}/api/${recurso}`));
    listas.set(recurso, lista);
    console.log(`  ${recurso.padEnd(30)} ${String(lista.length).padStart(4)} registros  ${(JSON.stringify(lista).length / 1024).toFixed(0).padStart(5)} KB`);
  }
  const fotos = fotosDeG02([...listas.values()], g02);
  const publica = (archivo: string) => `${url}/storage/v1/object/public/${BUCKET}/g02/${archivo}`;
  const copiadas = new Set<string>();
  for (const archivo of fotos) {
    const r = await fetch(publica(archivo), { method: 'HEAD', redirect: 'error', signal: AbortSignal.timeout(30_000) });
    if (r.ok) copiadas.add(archivo);
  }
  console.log(`  Fotos en el servidor de G02: ${fotos.length}, con copia: ${copiadas.size}.`);
  if (!values.ejecutar && !values.comparar) {
    console.log(`SIMULACIÓN: no se escribió nada. Campos: ${[...listas].map(([r, l]) => `\n  ${r}: ${[...new Set(l.flatMap((d) => Object.keys(d)))].join(', ')}`).join('')}`);
    return;
  }

  if (values.ejecutar) {
    // También cubre una lista que de pronto llega vacía.
    if (!values['permitir-menos']) {
      for (const [recurso, lista] of listas) {
        const antes = (await comoLaApp(recurso))?.length ?? 0;
        if (lista.length < antes / 2) throw new Error(`${recurso} bajó de ${antes} a ${lista.length} registros. Si es correcto, repite con --permitir-menos.`);
      }
    }
    const { SUPABASE_URL = '', SUPABASE_SERVICE_ROLE_KEY: clave = '' } = leerEnv(values.credenciales);
    if (servidor(SUPABASE_URL, SUPABASE, 'SUPABASE_URL') !== url) throw new Error('Las credenciales son de otro proyecto de Supabase.');
    if (!clave) throw new Error('Falta SUPABASE_SERVICE_ROLE_KEY.');
    // Las claves nuevas (sb_secret_) van solo en apikey; las antiguas (JWT), también en Authorization.
    const permiso: Record<string, string> = clave.startsWith('sb_secret_') ? { apikey: clave } : { apikey: clave, Authorization: `Bearer ${clave}` };
    for (const archivo of fotos.filter((f) => !copiadas.has(f))) {
      try {
        const r = await fetch(`${g02}/api/image/${archivo}`, { redirect: 'error', signal: AbortSignal.timeout(60_000) });
        if (!r.ok) throw new Error(`G02 respondió ${r.status}`);
        const datos = new Uint8Array(await r.arrayBuffer());
        const tipo = tipoDeImagen(datos);
        if (!tipo) throw new Error('no es una imagen');
        // Sin x-upsert: nunca reemplaza un archivo que ya exista.
        await pedirJson(`${url}/storage/v1/object/${BUCKET}/g02/${archivo}`, { method: 'POST', headers: { ...permiso, 'Content-Type': tipo, 'Cache-Control': 'max-age=31536000' }, body: datos });
        const vuelta = new Uint8Array(await (await fetch(publica(archivo), { redirect: 'error', signal: AbortSignal.timeout(60_000) })).arrayBuffer());
        if (!isDeepStrictEqual(vuelta, datos)) throw new Error('la copia no quedó igual');
        copiadas.add(archivo);
        console.log(`  ✓ ${archivo} (${(datos.length / 1024).toFixed(0)} KB)`);
      } catch (error) {
        // Una foto que falla conserva su dirección de G02; el resto de la copia sigue.
        console.warn(`  ! ${archivo}: ${(error as Error).message}`);
      }
    }
    const actualizado_en = new Date().toISOString();
    // En una sola petición: quedan todas o ninguna.
    await pedirJson(`${url}/rest/v1/espejo_g02?on_conflict=recurso`, {
      method: 'POST',
      headers: { ...permiso, 'Content-Type': 'application/json', Prefer: 'resolution=merge-duplicates,return=minimal' },
      body: JSON.stringify([...listas].map(([recurso, datos]) => ({ recurso, datos: conCopias(datos, g02, url, copiadas), actualizado_en }))),
    });
  }

  const distintas: string[] = [];
  for (const [recurso, lista] of listas) if (!isDeepStrictEqual(await comoLaApp(recurso), conCopias(lista, g02, url, copiadas))) distintas.push(recurso);
  if (distintas.length) throw new Error(`El espejo no es igual a G02 en: ${distintas.join(', ')}.`);
  console.log(`✓ Las ${listas.size} listas del espejo son iguales a G02, leídas con la clave de la app; ${copiadas.size} de ${fotos.length} fotos de G02 usan su copia.`);
}

try {
  await principal();
} catch (error) {
  const { message, cause } = error as Error;
  console.error(`✗ ${message}${cause instanceof Error ? ` (${cause.message})` : ''}`);
  process.exitCode = 1;
}
