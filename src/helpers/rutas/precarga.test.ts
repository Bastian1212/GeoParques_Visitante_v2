import test from 'node:test';
import assert from 'node:assert/strict';
import { crearPrecarga } from './precarga.ts';

const respirar = () => new Promise((listo) => { setImmediate(listo); });

function preparar(fallan: string[] = []) {
  const descargas: string[] = [];
  const canceladas: string[] = [];
  const soltadas: string[] = [];
  const precarga = crearPrecarga({
    descargar: async (url, señal) => {
      descargas.push(url);
      señal.addEventListener('abort', () => canceladas.push(url));
      if (fallan.includes(url)) throw new Error('sin señal');
      return new Blob([url]);
    },
    crearUrl: () => `blob:${descargas.at(-1)}`,
    soltarUrl: (url) => soltadas.push(url),
  });
  return { precarga, descargas, canceladas, soltadas };
}

test('descarga una vez, entrega la copia y suelta lo que ya no se pide', async () => {
  const { precarga, descargas, soltadas } = preparar();
  precarga.pedir(['a']);
  precarga.pedir(['a']);
  assert.equal(precarga.usar('a'), 'a', 'si aún no termina, la original');
  await respirar();
  assert.equal(precarga.usar('a'), 'blob:a');
  precarga.pedir(['b']);
  assert.deepEqual(soltadas, [], 'la que suena no se suelta');
  await respirar();
  assert.equal(precarga.usar('b'), 'blob:b');
  precarga.pedir([]);
  assert.deepEqual(soltadas, ['blob:a']);
  precarga.vaciar();
  assert.deepEqual(soltadas, ['blob:a', 'blob:b']);
  assert.deepEqual(descargas, ['a', 'b']);
});

test('si una descarga falla se usa la original y se puede volver a pedir', async () => {
  const { precarga, descargas } = preparar(['a']);
  precarga.pedir(['a']);
  await respirar();
  assert.equal(precarga.usar('a'), 'a');
  precarga.pedir(['a']);
  assert.deepEqual(descargas, ['a', 'a']);
});

test('cancela las descargas que dejaron de hacer falta y no guarda su resultado', async () => {
  const { precarga, canceladas, soltadas } = preparar();
  precarga.pedir(['a']);
  precarga.pedir([]);
  await respirar();
  assert.deepEqual(canceladas, ['a']);
  assert.deepEqual(soltadas, []);
  assert.equal(precarga.usar('a'), 'a');
});
