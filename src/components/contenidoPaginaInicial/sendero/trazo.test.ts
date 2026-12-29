import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Lapiz, largoEnScroll, ordenarMarcas, puntoEn, repartirPuntos } from './trazo.ts';

test('el lápiz llega al punto pedido y sigue desde ahí en el tramo siguiente', () => {
  const lapiz = new Lapiz(800);
  lapiz.tramo('a', { x: 0, y: 0, angulo: 0 }).ir(100, 200, 90).tramo('b').ir(50, 400, 90);
  const [a, b] = lapiz.tramos;
  assert.deepEqual(a.puntos.at(-1), [100, 200]);
  assert.deepEqual(b.puntos[0], [100, 200]);
  assert.equal(b.salto, false);
  assert.deepEqual(b.puntos.at(-1), [50, 400]);
  assert.equal(a.marcas[0].scroll, 200 - 0.62 * 800);
});

test('los puntos quedan juntos: la línea no se ve quebrada', () => {
  const { puntos } = new Lapiz(800).tramo('a', { x: 0, y: 0, angulo: 0 }).ir(300, 500, 90).arco(200, 500, 100, 0, 360).tramos[0];
  for (let i = 1; i < puntos.length; i++) assert.ok(Math.hypot(puntos[i][0] - puntos[i - 1][0], puntos[i][1] - puntos[i - 1][1]) < 14);
});

test('repartir puntos conserva los extremos y las distancias iguales', () => {
  const puntos = repartirPuntos([[0, 0], [10, 0], [10, 90]], 11);
  assert.equal(puntos.length, 11);
  assert.deepEqual(puntos[0], [0, 0]);
  assert.deepEqual(puntos[1], [10, 0]);
  assert.deepEqual(puntos[10], [10, 90]);
  assert.deepEqual(repartirPuntos([], 5), []);
  assert.deepEqual(repartirPuntos([[3, 4], [3, 4]], 2), [[3, 4], [3, 4]]);
});

test('las marcas nunca retroceden y el camino termina antes del final de la página', () => {
  const marcas = ordenarMarcas([{ largo: 0, scroll: 0 }, { largo: 560, scroll: 300 }, { largo: 700, scroll: 100 }, { largo: 900, scroll: 5000 }], 1000);
  for (let i = 1; i < marcas.length; i++) assert.ok(marcas[i].scroll >= marcas[i - 1].scroll);
  assert.equal(marcas.at(-1)?.scroll, 1000);
});

test('el largo dibujado sigue al scroll, también fuera de los extremos', () => {
  const marcas = [{ largo: 50, scroll: 0 }, { largo: 150, scroll: 100 }, { largo: 400, scroll: 200 }];
  assert.equal(largoEnScroll(marcas, -80), 50);
  assert.equal(largoEnScroll(marcas, 50), 100);
  assert.equal(largoEnScroll(marcas, 9999), 400);
  assert.equal(largoEnScroll([], 10), 0);
});

test('el caminante se ubica entre dos puntos del tramo', () => {
  const tramo = { puntos: [[0, 0], [10, 0], [10, 20]] as [number, number][], largos: [0, 10, 30] };
  assert.deepEqual(puntoEn(tramo, 5), [5, 0]);
  assert.deepEqual(puntoEn(tramo, 20), [10, 10]);
  assert.deepEqual(puntoEn(tramo, 99), [10, 20]);
});
