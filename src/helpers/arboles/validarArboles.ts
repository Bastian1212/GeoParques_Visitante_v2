import type { Tree } from '../../types.ts';

const ID_ARBOL = /^[a-f\d]{24}$/i;

function esArbol(valor: unknown): valor is Tree {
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

/** Un registro incompleto no debe ocultar los demás árboles ubicables del catálogo. */
export function validarArboles(valor: unknown): Tree[] {
  if (!Array.isArray(valor)) throw new Error('invalid-trees');
  const validos = valor.filter(esArbol);
  if (valor.length > 0 && validos.length === 0) throw new Error('invalid-trees');
  return validos;
}
