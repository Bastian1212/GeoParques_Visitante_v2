import test from 'node:test';
import assert from 'node:assert/strict';
import { esArbol, separarArbolesValidos } from './validarArboles.ts';

const arbol = (id: string, coordinates: unknown) => ({ _id: id, treeCard: 'b'.repeat(24), geometry: { type: 'Point', coordinates } });
const valido = arbol('a'.repeat(24), [-73.2501, -39.8044]);

test('un árbol con coordenadas fuera de rango no oculta a los demás', () => {
  // Caso real de producción: un árbol con cuatro enteros fuera de rango en coordinates.
  const roto = arbol('c'.repeat(24), [100000, 200000, 300000, 400000]);
  const { validos, descartados } = separarArbolesValidos([valido, roto, { ...valido, _id: 'd'.repeat(24) }]);
  assert.equal(validos.length, 2);
  assert.equal(descartados, 1);
  assert.ok(validos.every((elemento) => elemento.geometry.coordinates.length === 2));
});

test('descarta registros sin IDs de Mongo, sin punto o con coordenadas no numéricas', () => {
  for (const malo of [
    null, 'arbol', {}, { ...valido, _id: 'abc' }, { ...valido, treeCard: null },
    { ...valido, geometry: { type: 'Polygon', coordinates: [] } },
    arbol('e'.repeat(24), ['-73.2', '-39.8']), arbol('e'.repeat(24), [-73.2]), arbol('e'.repeat(24), [Number.NaN, 0]),
  ]) assert.equal(esArbol(malo), false);
  assert.equal(esArbol(valido), true);
});

test('lista sin árboles válidos queda vacía y cuenta todos los descartes', () => {
  assert.deepEqual(separarArbolesValidos([null, {}]), { validos: [], descartados: 2 });
  assert.deepEqual(separarArbolesValidos([]), { validos: [], descartados: 0 });
});
