// Piezas compartidas por generar-voces.ts y publicar.ts: leen los textos, arman el sendero final y
// llevan el registro de los MP3 ya generados. No se conectan a nada.
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

export type Idioma = 'es' | 'en';
export const IDIOMAS: readonly Idioma[] = ['es', 'en'];
export type Bilingue = Record<Idioma, string>;
export type Audio = Partial<Record<Idioma, string>>;

export interface Parada { _id: string; order: number; name: Bilingue; story: Bilingue; geometry: unknown; images?: string[]; audio?: Audio }
export interface Intermedio { _id: string; afterStop: number; name: Bilingue; story: Bilingue; audio?: Audio }
export interface Sendero { _id: string; name: string; stops: Parada[]; interludes: Intermedio[]; [campo: string]: unknown }
/** Un texto en un idioma: lo que se convierte en un MP3. */
export interface Pieza { _id: string; idioma: Idioma; nombre: string; sendero: string; texto: string }

const ID_MONGO = /^[0-9a-f]{24}$/;
export const RAIZ = join(import.meta.dirname, '..', '..');

// --- Textos -----------------------------------------------------------------------------------

export const leerJson = (ruta: string): unknown => {
  if (!existsSync(ruta)) throw new Error(`No existe ${ruta}.`);
  return JSON.parse(readFileSync(ruta, 'utf8'));
};
const esObjeto = (valor: unknown): valor is Record<string, unknown> => valor !== null && typeof valor === 'object' && !Array.isArray(valor);

function lista(ruta: string): Record<string, unknown>[] {
  const datos = leerJson(ruta);
  if (!Array.isArray(datos) || datos.length === 0 || !datos.every(esObjeto)) throw new Error(`${ruta}: se esperaba una lista con datos.`);
  return datos;
}
function bilingue(valor: unknown, donde: string): Bilingue {
  const textos = esObjeto(valor) ? valor : {};
  const [es, en] = IDIOMAS.map((idioma) => {
    const texto = textos[idioma];
    if (typeof texto !== 'string' || !texto.trim()) throw new Error(`${donde}: falta el texto en «${idioma}».`);
    // Eleven v4 interpreta «[…]» como una indicación de actuación y no lo lee.
    if (/[[\]]/.test(texto)) throw new Error(`${donde}: el texto en «${idioma}» tiene corchetes; la voz los tomaría como una indicación.`);
    return texto.trim();
  });
  return { es, en };
}
function idDe(valor: unknown, donde: string): string {
  if (typeof valor !== 'string' || !ID_MONGO.test(valor)) throw new Error(`${donde}: id no válido (${String(valor)}).`);
  return valor;
}

/** Une los senderos con los relatos revisados y la historia entre paradas. Falla si algo no calza. */
export function componerSenderos(rutas: { senderos: string; relatos: string; historia: string }): Sendero[] {
  const senderos = lista(rutas.senderos).map((s) => ({ ...s, _id: idDe(s._id, 'sendero') })) as unknown as Sendero[];
  const porId = new Map(senderos.map((s) => [s._id, s]));
  const relatos = new Map<string, Record<string, unknown>>();
  for (const r of lista(rutas.relatos)) {
    const id = idDe(r._id, 'relato');
    if (relatos.has(id)) throw new Error(`relatos: la parada ${id} está repetida.`);
    relatos.set(id, r);
  }

  const vistos = new Set<string>();
  const unico = (id: string) => {
    if (vistos.has(id)) throw new Error(`El id ${id} está repetido: cada texto necesita el suyo.`);
    vistos.add(id);
  };
  const descripciones = new Map(lista(join(import.meta.dirname, 'descripciones.json')).map((d) => [String(d._id), d.description]));
  for (const s of senderos) {
    const descripcion = descripciones.get(s._id);
    if (descripcion) {
      const { es, en } = bilingue(descripcion, `${s.name}, descripción`);
      const traducciones = esObjeto(s.translations) ? s.translations : {};
      s.description = es;
      s.translations = { ...traducciones, en: { ...(esObjeto(traducciones.en) ? traducciones.en : {}), description: en } };
    }
    if (!Array.isArray(s.stops) || s.stops.length === 0) throw new Error(`${s.name}: no tiene paradas.`);
    s.interludes = [];
    s.stops = s.stops.map((parada) => {
      const id = idDe(parada._id, s.name);
      unico(id);
      const relato = relatos.get(id);
      if (!relato) throw new Error(`relatos: falta la parada ${parada.order} de «${s.name}» (${id}).`);
      if (relato.senderoId !== s._id || relato.order !== parada.order) throw new Error(`relatos: la parada ${id} no calza con el sendero o el orden.`);
      relatos.delete(id);
      return { ...parada, name: bilingue(relato.name, `parada ${id}, nombre`), story: bilingue(relato.story, `parada ${id}, relato`) };
    });
  }
  if (relatos.size) throw new Error(`relatos: hay paradas que no existen en los senderos: ${[...relatos.keys()].join(', ')}.`);

  for (const h of lista(rutas.historia)) {
    const id = idDe(h._id, 'historia');
    unico(id);
    const sendero = porId.get(String(h.senderoId));
    if (!sendero) throw new Error(`historia ${id}: el sendero ${String(h.senderoId)} no existe.`);
    const despuesDe = h.afterStop;
    // Suena caminando hacia la parada siguiente: después de la última ya no hay tramo.
    if (typeof despuesDe !== 'number' || !sendero.stops.some((p) => p.order === despuesDe) || despuesDe >= Math.max(...sendero.stops.map((p) => p.order))) {
      throw new Error(`historia ${id}: afterStop ${String(despuesDe)} no es una parada con otra después en «${sendero.name}».`);
    }
    // Las fuentes quedan en el repositorio; no viajan a la app.
    sendero.interludes.push({ _id: id, afterStop: despuesDe, name: bilingue(h.name, `historia ${id}, nombre`), story: bilingue(h.story, `historia ${id}, texto`) });
  }
  for (const s of senderos) s.interludes.sort((a, b) => a.afterStop - b.afterStop);
  return senderos;
}

export const piezasDe = (senderos: Sendero[]): Pieza[] => senderos.flatMap((s) => [...s.stops, ...s.interludes].flatMap(({ _id, name, story }) => (
  IDIOMAS.map((idioma) => ({ _id, idioma, nombre: name[idioma], sendero: s.name, texto: story[idioma] })))));

/** Capítulos de la página «La historia del jardín» que no son relatos de una ruta. */
export const piezasDelJardin = (ruta: string): Pieza[] => lista(ruta).flatMap((c) => {
  const id = idDe(c._id, 'jardín');
  const nombre = bilingue(c.name, `jardín ${id}, nombre`);
  const texto = bilingue(c.story, `jardín ${id}, texto`);
  return IDIOMAS.map((idioma) => ({ _id: id, idioma, nombre: nombre[idioma], sendero: 'La historia del jardín', texto: texto[idioma] }));
});

// --- Registro de MP3 --------------------------------------------------------------------------

export interface Receta { voz: string; modelo: string; formato: string }
export interface AudioGenerado extends Receta { bytes: number; sha256: string; segundos: number; caracteres: number }
/** `audios` guarda todo lo pagado; `vigentes` dice cuál usar para cada «idioma/id». */
export interface Registro { audios: Record<string, AudioGenerado>; vigentes: Record<string, string> }

export const claveDe = ({ idioma, _id }: Pick<Pieza, 'idioma' | '_id'>) => `${idioma}/${_id}`;
/** El nombre cambia si cambia el texto, la voz o el modelo: así ningún teléfono se queda con el audio viejo. */
export function archivoDe(pieza: Pieza, { voz, modelo, formato }: Receta): string {
  const huella = createHash('sha256').update(JSON.stringify([pieza.texto, voz, modelo, formato])).digest('hex').slice(0, 8);
  return `${claveDe(pieza)}-${huella}.mp3`;
}
export const sha256 = (datos: Uint8Array) => createHash('sha256').update(datos).digest('hex');

export function escribirAtomico(ruta: string, datos: string | Uint8Array): void {
  mkdirSync(dirname(ruta), { recursive: true });
  const temporal = `${ruta}.${process.pid}.tmp`;
  writeFileSync(temporal, datos);
  renameSync(temporal, ruta);
}
const rutaRegistro = (salida: string) => join(salida, 'registro.json');
export function leerRegistro(salida: string): Registro {
  return existsSync(rutaRegistro(salida)) ? leerJson(rutaRegistro(salida)) as Registro : { audios: {}, vigentes: {} };
}
export const guardarRegistro = (salida: string, registro: Registro) => escribirAtomico(rutaRegistro(salida), `${JSON.stringify(registro, null, 2)}\n`);

// --- MP3 --------------------------------------------------------------------------------------

const KBPS_V1 = [0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320];
const KBPS_V2 = [0, 8, 16, 24, 32, 40, 48, 56, 64, 80, 96, 112, 128, 144, 160];
const HERCIOS_V1 = [44100, 48000, 32000];

/** Duración en segundos recorriendo los cuadros MP3 (capa III), o null si los datos no son un MP3. */
export function segundosDeMp3(datos: Uint8Array): number | null {
  let i = 0;
  if (datos.length > 10 && datos[0] === 0x49 && datos[1] === 0x44 && datos[2] === 0x33) { // «ID3»
    i = 10 + ((datos[6] & 0x7f) << 21 | (datos[7] & 0x7f) << 14 | (datos[8] & 0x7f) << 7 | (datos[9] & 0x7f));
  }
  let segundos = 0;
  let cuadros = 0;
  while (i + 4 <= datos.length && datos[i] === 0xff && (datos[i + 1] & 0xe0) === 0xe0) {
    const version = (datos[i + 1] >> 3) & 3; // 3 = MPEG-1, 2 = MPEG-2, 0 = MPEG-2.5
    const capa = (datos[i + 1] >> 1) & 3; // 1 = capa III
    const kbps = (version === 3 ? KBPS_V1 : KBPS_V2)[datos[i + 2] >> 4];
    const base = HERCIOS_V1[(datos[i + 2] >> 2) & 3];
    if (version === 1 || capa !== 1 || !kbps || !base) break;
    const hercios = version === 3 ? base : version === 2 ? base / 2 : base / 4;
    const muestras = version === 3 ? 1152 : 576;
    i += Math.floor((muestras / 8) * kbps * 1000 / hercios) + ((datos[i + 2] >> 1) & 1);
    segundos += muestras / hercios;
    cuadros += 1;
  }
  return cuadros >= 10 ? segundos : null;
}

// --- Red --------------------------------------------------------------------------------------

/** Solo se acepta el servidor oficial o, para las pruebas, uno en este mismo computador. */
export function servidor(url: string, oficial: RegExp, nombre: string): string {
  const limpia = url.replace(/\/+$/, '');
  if (!oficial.test(limpia) && !/^http:\/\/127\.0\.0\.1:\d+$/.test(limpia)) throw new Error(`${nombre} no es válida.`);
  return limpia;
}
