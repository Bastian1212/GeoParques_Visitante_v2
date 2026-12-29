import assert from 'node:assert/strict';
import test from 'node:test';
import { debeCerrar } from './arrastre.ts';

test('cierra al bajar bastante o con un gesto rápido', () => {
  assert.equal(debeCerrar(160, 600, 0), true);
  assert.equal(debeCerrar(70, 200, 0), true); // En una hoja baja basta con menos.
  assert.equal(debeCerrar(40, 600, 0.9), true);
});

test('no cierra con un roce, a medio camino o si el dedo vuelve a subir', () => {
  assert.equal(debeCerrar(8, 600, 2), false);
  assert.equal(debeCerrar(90, 600, 0.1), false);
  assert.equal(debeCerrar(200, 600, -0.8), false);
});
