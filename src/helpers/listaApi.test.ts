import test from 'node:test';
import assert from 'node:assert/strict';
import { listaApi } from './listaApi.ts';

test('entrega la lista sin elementos vacíos', () => {
  assert.deepEqual(listaApi({ data: [{ _id: 'a' }, null, 'x', { _id: 'b' }] }), [{ _id: 'a' }, { _id: 'b' }]);
  assert.deepEqual(listaApi({ data: [] }), []);
});

test('una respuesta con otra forma es una falla', () => {
  for (const respuesta of [{ data: {} }, { data: null }, {}, null, '<html>']) assert.throws(() => listaApi(respuesta));
});
