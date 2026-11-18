import type { Tree } from '../../types';

export const ID_ARBOL = /^[a-f\d]{24}$/i;

/** Árbol con IDs de Mongo y un punto GeoJSON [lng, lat] dentro de rango. */
export function esArbol(valor: unknown): valor is Tree {
  if (!valor || typeof valor !== 'object') return false;
  const arbol = valor as Record<string, unknown>;
  if (typeof arbol._id !== 'string' || !ID_ARBOL.test(arbol._id) || typeof arbol.treeCard !== 'string' || !ID_ARBOL.test(arbol.treeCard)) return false;
  const geometria = arbol.geometry;
  if (!geometria || typeof geometria !== 'object' || !('type' in geometria) || geometria.type !== 'Point' || !('coordinates' in geometria)) return false;
  const coordenadas = geometria.coordinates;
  return Array.isArray(coordenadas) && coordenadas.length >= 2
    && coordenadas.every((coordenada) => typeof coordenada === 'number' && Number.isFinite(coordenada))
    && Math.abs(coordenadas[0]) <= 180 && Math.abs(coordenadas[1]) <= 90;
}

/**
 * Separa los árboles que se pueden dibujar de los mal cargados en la base. Un registro roto
 * (p. ej. coordenadas fuera de rango) no debe ocultar todo el mapa: se omite solo ese.
 */
export function separarArbolesValidos(lista: readonly unknown[]): { validos: Tree[]; descartados: number } {
  const validos = lista.filter(esArbol);
  return { validos, descartados: lista.length - validos.length };
}
