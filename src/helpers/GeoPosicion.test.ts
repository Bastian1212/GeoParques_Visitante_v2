import { afterEach, test } from 'node:test';
import assert from 'node:assert/strict';
import geo, { guardarPosicion } from './GeoPosicion.ts';

afterEach(() => guardarPosicion(null));
test('el seguimiento no obtiene GPS ni reutiliza posiciones al detener', async () => {
  assert.equal(await geo.obtenerPosicionFormateada(), null);
  guardarPosicion({ lat: -39.8, lng: -73.2, precision: 5, tiempo: Date.now() });
  assert.deepEqual(await geo.obtenerPosicionFormateada(), { type: 'Point', coordinates: [-39.8, -73.2] });
  guardarPosicion(null);
  assert.equal(await geo.obtenerPosicionFormateada(), null);
});
test('no publica una ubicación que ya perdió vigencia', async () => {
  guardarPosicion({ lat: -39.8, lng: -73.2, precision: 5, tiempo: Date.now() - 61000 });
  assert.equal(await geo.obtenerPosicionFormateada(), null);
});
