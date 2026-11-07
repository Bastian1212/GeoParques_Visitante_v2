import type { Position } from '../../types.ts';
export interface GeoTree { _id: string; treeCard?: string; geometry?: { coordinates: unknown[] } }
export interface NearbyTree<T extends GeoTree> { arbol: T; distancia: number }
export interface NearbySpecies<T extends GeoTree> extends NearbyTree<T> { fichaId: string; cantidad: number }
import { aRadianes, distanciaMetros, posicionDeArbol } from './distancia.ts';

const METROS_POR_GRADO_LAT = 111320;

/**
 * Árboles a menos de `radioEntradaM` de la posición, del más cercano al más lejano.
 *
 * Histéresis: un árbol que ya estaba en la lista (su _id viene en `idsPrevios`) solo sale
 * cuando se aleja más de radioEntradaM + margenSalidaM. Así la lista no parpadea con el
 * error normal del GPS cuando el visitante está cerca del borde del radio.
 */
export function calcularCercanos<T extends GeoTree>(posicion: Position | null, arboles: T[], { radioEntradaM, margenSalidaM }: { radioEntradaM: number; margenSalidaM: number }, idsPrevios = new Set<string>()) {
  if (!posicion || !Array.isArray(arboles)) return [];

  const radioSalidaM = radioEntradaM + margenSalidaM;
  // Prefiltro por caja: descarta sin calcular distancias los árboles claramente lejanos.
  const margenLat = radioSalidaM / METROS_POR_GRADO_LAT;
  const margenLng = radioSalidaM / (METROS_POR_GRADO_LAT * Math.max(Math.cos(aRadianes(posicion.lat)), 0.01));

  const cercanos: NearbyTree<T>[] = [];
  for (const arbol of arboles) {
    const punto = posicionDeArbol(arbol);
    if (!punto) continue;
    if (Math.abs(punto.lat - posicion.lat) > margenLat || Math.abs(punto.lng - posicion.lng) > margenLng) continue;

    const distancia = distanciaMetros(posicion, punto);
    const limite = idsPrevios.has(arbol._id) ? radioSalidaM : radioEntradaM;
    if (distancia <= limite) cercanos.push({ arbol, distancia });
  }
  return cercanos.sort((a, b) => a.distancia - b.distancia);
}

/**
 * Una entrada por especie (ficha), con su árbol más cercano y cuántos árboles de esa
 * especie hay dentro del radio. Espera la lista ya ordenada por distancia.
 */
export function agruparPorEspecie<T extends GeoTree>(cercanos: NearbyTree<T>[]) {
  const porEspecie = new Map<string, NearbySpecies<T>>();
  for (const { arbol, distancia } of cercanos) {
    const fichaId = arbol.treeCard ?? arbol._id;
    const existente = porEspecie.get(fichaId);
    if (existente) {
      existente.cantidad += 1;
    } else {
      porEspecie.set(fichaId, { fichaId, arbol, distancia, cantidad: 1 });
    }
  }
  return [...porEspecie.values()];
}

/**
 * Árbol más cercano de una especie (ficha) y cuántos árboles de esa especie hay en total.
 * Devuelve null si no hay posición o la especie no tiene árboles con ubicación válida.
 */
export function arbolMasCercanoDeEspecie<T extends GeoTree>(posicion: Position | null, arboles: T[], fichaId: string) {
  if (!posicion || !Array.isArray(arboles)) return null;

  let mejor: { arbol: T; punto: Position; distancia: number } | null = null;
  let total = 0;
  for (const arbol of arboles) {
    if (arbol.treeCard !== fichaId) continue;
    const punto = posicionDeArbol(arbol);
    if (!punto) continue;
    total += 1;
    const distancia = distanciaMetros(posicion, punto);
    if (!mejor || distancia < mejor.distancia) mejor = { arbol, punto, distancia };
  }
  return mejor ? { ...mejor, total } : null;
}

/** Avance del recorrido entre 0 y 1, desde la distancia al empezar hasta la actual. */
export function avanceRecorrido(distanciaInicialM: number, distanciaActualM: number) {
  if (!(distanciaInicialM > 0)) return 0;
  return Math.min(1, Math.max(0, 1 - distanciaActualM / distanciaInicialM));
}
