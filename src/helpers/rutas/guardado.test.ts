import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { escribirRecorrido, leerRecorrido } from './guardado.ts';
import type { RutaNarrada } from './ruta.ts';

const ruta = {
  id: 'r', nombre: '', descripcion: '', dificultad: null, duracionMin: null, largoM: 500, trazado: [],
  paradas: [{ id: 'a' }, { id: 'b' }],
  capsulas: [{ id: 'c' }],
} as unknown as RutaNarrada;

describe('recorrido guardado', () => {
  it('vuelve a leer lo que escribió', () => {
    const guardado = { estado: { visitadas: ['a'], capsulas: ['c'], avanceM: 120, fueraDeRuta: true }, inicio: 1000 };
    assert.deepEqual(leerRecorrido(escribirRecorrido(guardado), ruta, 2000), { ...guardado, estado: { ...guardado.estado, fueraDeRuta: false } });
  });

  it('descarta paradas que no son de la ruta, repetidas y avances fuera de rango', () => {
    const texto = JSON.stringify({ visitadas: ['a', 'a', 'x', 7], capsulas: ['c', 'a', null], avanceM: 9000, inicio: 1000 });
    assert.deepEqual(leerRecorrido(texto, ruta, 2000)?.estado, { visitadas: ['a'], capsulas: ['c'], avanceM: 500, fueraDeRuta: false });
  });

  it('lee avances guardados antes de que hubiera cápsulas', () => {
    const texto = JSON.stringify({ visitadas: ['a'], avanceM: 10, inicio: 1000 });
    assert.deepEqual(leerRecorrido(texto, ruta, 2000)?.estado.capsulas, []);
  });

  it('ignora guardados corruptos, incompletos o del futuro', () => {
    assert.equal(leerRecorrido(null, ruta), null);
    assert.equal(leerRecorrido('{no es json', ruta), null);
    assert.equal(leerRecorrido(JSON.stringify({ visitadas: [] }), ruta), null);
    assert.equal(leerRecorrido(JSON.stringify({ visitadas: [], avanceM: 0, inicio: 5000 }), ruta, 2000), null);
  });
});
