import type { Position } from '../../types.ts';
// Cálculos geográficos para distancias cortas dentro de un parque.
// Las posiciones son { lat, lng } en grados decimales.

const RADIO_TIERRA_M = 6371008.8;
const PUNTOS_CARDINALES = ['norte', 'noreste', 'este', 'sureste', 'sur', 'suroeste', 'oeste', 'noroeste'];

export const aRadianes = (grados: number) => (grados * Math.PI) / 180;

export function esCoordenadaValida(lat: unknown, lng: unknown) {
  return typeof lat === 'number' && typeof lng === 'number' && Number.isFinite(lat) && Number.isFinite(lng) && Math.abs(lat) <= 90 && Math.abs(lng) <= 180;
}

/** Distancia en metros entre dos posiciones (fórmula del haversine). */
export function distanciaMetros(a: Position, b: Position) {
  const dLat = aRadianes(b.lat - a.lat);
  const dLng = aRadianes(b.lng - a.lng);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(aRadianes(a.lat)) * Math.cos(aRadianes(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * RADIO_TIERRA_M * Math.asin(Math.min(1, Math.sqrt(h)));
}

/**
 * Los puntos a menos de `radioM` del centro o, si no hay ninguno, todos. El catálogo tiene
 * ejemplares en otros campus, a 3 km: encuadrarlos junto al jardín alejaría el mapa a la ciudad.
 */
export function puntosCercaDe(centro: Position, puntos: Position[], radioM: number): Position[] {
  const cerca = puntos.filter((punto) => distanciaMetros(centro, punto) <= radioM);
  return cerca.length ? cerca : puntos;
}

/** Rumbo inicial desde a hacia b, en grados desde el norte (0 a 360). */
export function rumboGrados(a: Position, b: Position) {
  const lat1 = aRadianes(a.lat);
  const lat2 = aRadianes(b.lat);
  const dLng = aRadianes(b.lng - a.lng);
  const y = Math.sin(dLng) * Math.cos(lat2);
  const x = Math.cos(lat1) * Math.sin(lat2) - Math.sin(lat1) * Math.cos(lat2) * Math.cos(dLng);
  return ((Math.atan2(y, x) * 180) / Math.PI + 360) % 360;
}

/** Punto cardinal en español para un rumbo ("norte", "noreste", ...). */
export function puntoCardinal(grados: number) {
  const normalizado = ((grados % 360) + 360) % 360;
  return PUNTOS_CARDINALES[Math.round(normalizado / 45) % 8];
}

/** Minutos estimados a pie, redondeados y con un mínimo de 1. */
export function minutosCaminando(metros: number, velocidadMs: number) {
  return Math.max(1, Math.round(metros / velocidadMs / 60));
}

/**
 * Posición { lat, lng } de un árbol a partir de su geometría GeoJSON,
 * que guarda las coordenadas como [lng, lat]. Devuelve null si no es válida.
 */
export function posicionDeArbol(arbol: unknown): Position | null {
  if (!arbol || typeof arbol !== 'object' || !('geometry' in arbol)) return null;
  const geometry = arbol.geometry;
  if (!geometry || typeof geometry !== 'object' || !('coordinates' in geometry)) return null;
  const coordenadas = geometry.coordinates;
  if (!Array.isArray(coordenadas) || coordenadas.length < 2) return null;
  const lng = Number(coordenadas[0]);
  const lat = Number(coordenadas[1]);
  return esCoordenadaValida(lat, lng) ? { lat, lng } : null;
}
