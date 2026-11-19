import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type { Tree } from '../../types.ts';
import { validarArboles } from './validarArboles.ts';

function arbol(indice = 1): Tree {
  return {
    _id: indice.toString(16).padStart(24, '0'),
    treeCard: '6650a10000000000000000a1',
    geometry: { type: 'Point', coordinates: [-73.25, -39.8] },
  };
}

describe('validación del catálogo de árboles', () => {
  it('conserva los 34 árboles válidos de una respuesta con 35 registros', () => {
    const validos = Array.from({ length: 34 }, (_, indice) => arbol(indice + 1));
    const invalido = { ...arbol(35), geometry: { type: 'Point', coordinates: [-73.25, -390] } };
    const catalogo = [...validos.slice(0, 17), invalido, ...validos.slice(17)];
    assert.deepEqual(validarArboles(catalogo), validos);
    assert.equal(catalogo.length, 35);
    assert.equal(validarArboles(catalogo)[0], validos[0]);
  });

  it('distingue un catálogo legítimamente vacío de uno completamente inválido', () => {
    assert.deepEqual(validarArboles([]), []);
    assert.throws(() => validarArboles([null, {}, { ...arbol(), treeCard: '' }]), /invalid-trees/);
  });

  it('rechaza respuestas que no son arreglos', () => {
    for (const valor of [null, undefined, {}, { data: [] }, '[]']) {
      assert.throws(() => validarArboles(valor), /invalid-trees/);
    }
  });

  it('mantiene la validación de geometría, coordenadas finitas y límites geográficos', () => {
    const valido = arbol();
    for (const geometry of [
      null, {}, { type: 'LineString', coordinates: [-73.25, -39.8] },
      { type: 'Point', coordinates: [] }, { type: 'Point', coordinates: [-73.25] },
      { type: 'Point', coordinates: ['-73.25', -39.8] },
      { type: 'Point', coordinates: [-73.25, null] },
      { type: 'Point', coordinates: [-181, -39.8] },
      { type: 'Point', coordinates: [-73.25, 91] },
      { type: 'Point', coordinates: [NaN, -39.8] },
      { type: 'Point', coordinates: [-73.25, Infinity] },
      { type: 'Point', coordinates: [-73.25, -39.8, 'extra'] },
    ]) assert.deepEqual(validarArboles([valido, { ...arbol(2), geometry }]), [valido]);
    assert.equal(validarArboles([{ ...valido, geometry: { type: 'Point', coordinates: [180, -90, 12] } }]).length, 1);
  });

  it('mantiene ObjectIds válidos sin convertir ni aceptar referencias pobladas', () => {
    const valido = arbol();
    for (const referencia of ['', null, 1, {}, { _id: valido.treeCard }, '../fichas', 'a'.repeat(25)]) {
      assert.deepEqual(validarArboles([valido, { ...arbol(2), treeCard: referencia }]), [valido]);
      assert.deepEqual(validarArboles([valido, { ...arbol(2), _id: referencia }]), [valido]);
    }
    assert.equal(validarArboles([{ ...valido, _id: 'ABCDEF123456ABCDEF123456', treeCard: 'ABCDEF123456ABCDEF123456' }]).length, 1);
  });
});
