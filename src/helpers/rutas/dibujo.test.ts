import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { dibujarRuta } from './dibujo.ts';

describe('dibujarRuta', () => {
  it('ajusta el trazado a la caja con el margen pedido y el norte arriba', () => {
    const trazado = [{ lat: -39.8040, lng: -73.2500 }, { lat: -39.8050, lng: -73.2500 }];
    const { linea, puntos } = dibujarRuta(trazado, [trazado[1]], 100, 100, 10);
    // De norte a sur: baja de y = 10 a y = 90, centrado en x.
    assert.equal(linea, 'M50 10 L50 90');
    assert.deepEqual(puntos, [{ x: 50, y: 90 }]);
  });

  it('no deforma: usa la misma escala en ambos ejes', () => {
    const trazado = [{ lat: -39.8040, lng: -73.2510 }, { lat: -39.8045, lng: -73.2500 }];
    const { puntos } = dibujarRuta(trazado, trazado, 200, 200, 0);
    const ancho = Math.abs(puntos[1].x - puntos[0].x);
    const alto = Math.abs(puntos[1].y - puntos[0].y);
    // 0,001° de longitud mide cos(39,8°) veces lo que 0,001° de latitud: el doble de largo × 0,768.
    assert.equal(ancho, 200);
    assert.ok(Math.abs(alto / ancho - 0.5 / Math.cos((39.80425 * Math.PI) / 180)) < 0.01);
  });

  it('con un trazado vacío no dibuja nada', () => {
    assert.deepEqual(dibujarRuta([], [], 100, 100, 10), { linea: '', puntos: [] });
  });
});
