import type { Position } from '../../types.ts';
import { distanciaMetros, esCoordenadaValida } from '../geo/distancia.ts';

// Convierte un sendero de la API en una ruta narrada lista para la interfaz.
// Los datos vienen de la base, así que se validan uno por uno: una parada mala se descarta sin
// botar la ruta completa, pero una ruta sin trazado o sin paradas no se ofrece.

export type Idioma = 'es' | 'en';
export type Dificultad = 'facil' | 'media' | 'dificil';

/** Lo que se lee o se escucha, sea en una parada o caminando. */
export interface Relato {
  id: string;
  nombre: string;
  relato: string;
  /** Idioma real del relato: puede ser el otro si falta la traducción (para el atributo lang). */
  idiomaRelato: Idioma;
  /** MP3 grabado en ese mismo idioma, o null si lo lee la voz del teléfono. */
  audio: string | null;
}

export interface ParadaRuta extends Relato {
  orden: number;
  posicion: Position;
  imagenes: string[];
}

/** Trozo de historia que suena caminando entre una parada y la siguiente. No cuenta como parada. */
export interface Capsula extends Relato {
  /** Id de la parada que la antecede; siempre hay otra después. */
  despuesDe: string;
}

export interface RutaNarrada {
  id: string;
  nombre: string;
  descripcion: string;
  dificultad: Dificultad | null;
  duracionMin: number | null;
  /** Largo medido sobre el trazado: el campo `distance` de la base no siempre calza con él. */
  largoM: number;
  trazado: Position[];
  paradas: ParadaRuta[];
  capsulas: Capsula[];
}

const ID_MONGO = /^[0-9a-f]{24}$/i;
const esObjeto = (valor: unknown): valor is Record<string, unknown> => valor !== null && typeof valor === 'object' && !Array.isArray(valor);
const texto = (valor: unknown) => (typeof valor === 'string' ? valor.trim() : '');
const otroIdioma = (idioma: Idioma): Idioma => (idioma === 'es' ? 'en' : 'es');
export const idiomaDe = (idioma: string): Idioma => (idioma === 'en' ? 'en' : 'es');

/** [lng, lat] de GeoJSON a { lat, lng }, o null si no es una coordenada válida. */
function posicionDe(coordenadas: unknown): Position | null {
  if (!Array.isArray(coordenadas) || coordenadas.length < 2) return null;
  const [lng, lat] = coordenadas;
  return esCoordenadaValida(lat, lng) ? { lat, lng } : null;
}

/** Texto en el idioma pedido o, si falta, en el otro. */
function textoEn(valor: unknown, idioma: Idioma): { texto: string; idioma: Idioma } | null {
  if (!esObjeto(valor)) return null;
  for (const candidato of [idioma, otroIdioma(idioma)]) {
    const encontrado = texto(valor[candidato]);
    if (encontrado) return { texto: encontrado, idioma: candidato };
  }
  return null;
}

// http solo se acepta desde el propio computador (datos de prueba locales): nunca sale a la red.
const LOCALES = new Set(['localhost', '127.0.0.1', '[::1]']);

export function esUrlSegura(url: unknown): url is string {
  if (typeof url !== 'string') return false;
  try {
    const { protocol, hostname } = new URL(url);
    return protocol === 'https:' || (protocol === 'http:' && LOCALES.has(hostname));
  } catch {
    return false; // No es una URL absoluta: se descarta a propósito.
  }
}

/** Solo imágenes https (o http local): los nombres de archivo sueltos de GeoAR no se muestran. */
const imagenesSeguras = (valor: unknown): string[] => (Array.isArray(valor) ? valor.filter(esUrlSegura) : []);

/** Nombre y relato en el idioma pedido (o el otro), con el audio del idioma en que quedó el relato. */
function relatoDe(dato: Record<string, unknown>, idioma: Idioma): Omit<Relato, 'id'> | null {
  const nombre = textoEn(dato.name, idioma);
  const relato = textoEn(dato.story, idioma);
  if (!nombre || !relato) return null;
  const audio = esObjeto(dato.audio) ? dato.audio[relato.idioma] : null;
  return { nombre: nombre.texto, relato: relato.texto, idiomaRelato: relato.idioma, audio: esUrlSegura(audio) ? audio : null };
}

function trazadoDe(path: unknown): Position[] {
  if (!esObjeto(path) || path.type !== 'LineString' || !Array.isArray(path.coordinates)) return [];
  const puntos: Position[] = [];
  for (const coordenadas of path.coordinates) {
    const punto = posicionDe(coordenadas);
    const anterior = puntos[puntos.length - 1];
    // Se omiten los puntos inválidos y los repetidos seguidos (no aportan al dibujo ni al largo).
    if (punto && !(anterior && anterior.lat === punto.lat && anterior.lng === punto.lng)) puntos.push(punto);
  }
  return puntos;
}

// La base guarda la dificultad como texto libre («Fácil», «Baja», «Easy»…): se lleva a un código
// para que la interfaz la traduzca.
const DIFICULTADES: Record<string, Dificultad> = {
  facil: 'facil', baja: 'facil', easy: 'facil',
  media: 'media', moderada: 'media', medium: 'media', moderate: 'media',
  dificil: 'dificil', alta: 'dificil', hard: 'dificil', difficult: 'dificil',
};
export function dificultadDe(valor: unknown): Dificultad | null {
  const clave = texto(valor).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  return Object.hasOwn(DIFICULTADES, clave) ? DIFICULTADES[clave] : null;
}

/** Duración en minutos si la base la trae en minutos («min», «minutos»); otras unidades se ignoran. */
function minutosDe(duracion: unknown): number | null {
  if (!esObjeto(duracion) || !/^min/i.test(texto(duracion.unit))) return null;
  const valor = duracion.value;
  return typeof valor === 'number' && Number.isFinite(valor) && valor > 0 ? valor : null;
}

export const largoTrazado = (trazado: Position[]) => trazado.reduce((total, punto, i) => (i === 0 ? 0 : total + distanciaMetros(trazado[i - 1], punto)), 0);

function paradaDe(parada: unknown, idioma: Idioma): ParadaRuta | null {
  if (!esObjeto(parada)) return null;
  const id = texto(parada._id);
  const orden = parada.order;
  if (!ID_MONGO.test(id) || typeof orden !== 'number' || !Number.isFinite(orden)) return null;
  const posicion = esObjeto(parada.geometry) && parada.geometry.type === 'Point' ? posicionDe(parada.geometry.coordinates) : null;
  const relato = relatoDe(parada, idioma);
  if (!posicion || !relato) return null;
  return { id: id.toLowerCase(), orden, ...relato, posicion, imagenes: imagenesSeguras(parada.images) };
}

const ID_CAPSULA = /^[\w-]{1,64}$/;

/** Cápsulas válidas en el orden del recorrido. Una mala se descarta sin botar la ruta. */
function capsulasDe(valor: unknown, paradas: ParadaRuta[], idioma: Idioma): Capsula[] {
  if (!Array.isArray(valor)) return [];
  const usados = new Set(paradas.map(({ id }) => id));
  const capsulas: { indice: number; capsula: Capsula }[] = [];
  for (const dato of valor) {
    if (!esObjeto(dato)) continue;
    const id = texto(dato._id);
    const indice = paradas.findIndex(({ orden }) => orden === dato.afterStop);
    const relato = relatoDe(dato, idioma);
    // Después de la última parada ya no se camina: no hay dónde escucharla.
    if (!ID_CAPSULA.test(id) || usados.has(id) || indice < 0 || indice >= paradas.length - 1 || !relato) continue;
    usados.add(id);
    capsulas.push({ indice, capsula: { id, ...relato, despuesDe: paradas[indice].id } });
  }
  return capsulas.sort((a, b) => a.indice - b.indice).map(({ capsula }) => capsula);
}

/** Ruta narrada a partir de un sendero de la API, o null si no tiene trazado o paradas válidas. */
export function rutaNarrada(sendero: unknown, idiomaPedido: string): RutaNarrada | null {
  if (!esObjeto(sendero)) return null;
  const id = texto(sendero._id);
  if (!ID_MONGO.test(id)) return null;
  const idioma = idiomaDe(idiomaPedido);

  const trazado = trazadoDe(sendero.path);
  if (trazado.length < 2) return null;

  // Paradas válidas, sin repetir el mismo _id, en orden.
  const porId = new Map<string, ParadaRuta>();
  for (const dato of Array.isArray(sendero.stops) ? sendero.stops : []) {
    const parada = paradaDe(dato, idioma);
    if (parada && !porId.has(parada.id)) porId.set(parada.id, parada);
  }
  const paradas = [...porId.values()].sort((a, b) => a.orden - b.orden);
  if (paradas.length === 0) return null;

  // Los campos de siempre están en español; el inglés vive en translations.en.
  const traduccion = idioma === 'en' && esObjeto(sendero.translations) && esObjeto(sendero.translations.en) ? sendero.translations.en : {};
  const nombre = texto(traduccion.name) || texto(sendero.name);
  if (!nombre) return null;

  return {
    id: id.toLowerCase(),
    nombre,
    descripcion: texto(traduccion.description) || texto(sendero.description),
    dificultad: dificultadDe(sendero.difficulty),
    duracionMin: minutosDe(sendero.duration),
    largoM: Math.round(largoTrazado(trazado)),
    trazado,
    paradas,
    capsulas: capsulasDe(sendero.interludes, paradas, idioma),
  };
}

/** Las rutas narradas de una lista de senderos; los que no lo son se omiten. */
export const rutasNarradas = (senderos: unknown, idioma: string): RutaNarrada[] =>
  (Array.isArray(senderos) ? senderos : []).map((sendero) => rutaNarrada(sendero, idioma)).filter((ruta): ruta is RutaNarrada => ruta !== null);
