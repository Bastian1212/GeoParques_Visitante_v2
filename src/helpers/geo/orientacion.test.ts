import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import { distanciaMetros, rumboGrados } from './distancia.ts';
import {
  actualizarTendencia,
  conoOrientacion,
  desplazarPunto,
  instruccionGiro,
  orientacionDesdeLectura,
  rumboRelativo,
  suavizarOrientacion,
  type EstadoTendencia,
} from './orientacion.ts';

const JARDIN = { lat: -39.804092, lng: -73.250130 };
const UMBRAL = 4;
const cerca = (valor: number, esperado: number, tolerancia: number) =>
  assert.ok(Math.abs(valor - esperado) <= tolerancia, `${valor} no está a ±${tolerancia} de ${esperado}`);

function recorrer(distancias: number[]) {
  let estado: EstadoTendencia | null = null;
  return distancias.map((distancia) => (estado = actualizarTendencia(estado, distancia, UMBRAL)).tendencia);
}

describe('tendencia del recorrido', () => {
  it('empieza sin opinar hasta que la distancia cambia lo suficiente', () => {
    assert.deepEqual(recorrer([59, 58, 57]), ['inicio', 'inicio', 'inicio']);
  });

  it('avisa que se acerca al bajar el umbral y lo mantiene mientras sigue bajando', () => {
    assert.deepEqual(recorrer([59, 55, 54, 53, 50]), ['inicio', 'acercando', 'acercando', 'acercando', 'acercando']);
  });

  it('avisa que se aleja cuando retrocede el umbral desde el punto más cercano', () => {
    // Llega a 40 m, luego camina en sentido contrario.
    assert.deepEqual(recorrer([59, 50, 40, 42, 44]), ['inicio', 'acercando', 'acercando', 'acercando', 'alejando']);
  });

  it('no parpadea con el temblor normal del GPS', () => {
    assert.deepEqual(recorrer([59, 54, 56, 53, 55, 54]), ['inicio', 'acercando', 'acercando', 'acercando', 'acercando', 'acercando']);
  });

  it('vuelve a "acercando" después de darse vuelta', () => {
    assert.deepEqual(recorrer([30, 34, 38, 35, 34]), ['inicio', 'alejando', 'alejando', 'alejando', 'acercando']);
  });

  it('ignora distancias no numéricas', () => {
    const previo: EstadoTendencia = { tendencia: 'acercando', ancla: 20 };
    assert.equal(actualizarTendencia(previo, Number.NaN, UMBRAL), previo);
    assert.equal(actualizarTendencia(null, Number.NaN, UMBRAL).tendencia, 'inicio');
  });
});

describe('giro relativo al teléfono', () => {
  it('calcula el ángulo del árbol respecto de hacia dónde mira el teléfono', () => {
    assert.equal(rumboRelativo(90, 0), 90);
    assert.equal(rumboRelativo(0, 90), -90);
    assert.equal(rumboRelativo(10, 350), 20);
    assert.equal(rumboRelativo(350, 10), -20);
    assert.equal(rumboRelativo(180, 0), 180);
  });

  it('traduce el ángulo a una instrucción simple', () => {
    assert.equal(instruccionGiro(0), 'derecho');
    assert.equal(instruccionGiro(-25), 'derecho');
    assert.equal(instruccionGiro(60), 'derecha');
    assert.equal(instruccionGiro(-60), 'izquierda');
    assert.equal(instruccionGiro(135), 'atras');
    assert.equal(instruccionGiro(-170), 'atras');
  });
});

describe('lectura de la brújula', () => {
  it('usa webkitCompassHeading en iPhone', () => {
    assert.equal(orientacionDesdeLectura({ webkitCompassHeading: 270, alpha: 12 }), 270);
    assert.equal(orientacionDesdeLectura({ webkitCompassHeading: 350 }, 90), 80);
  });

  it('descarta la brújula de iPhone sin calibrar', () => {
    assert.equal(orientacionDesdeLectura({ webkitCompassHeading: 120, webkitCompassAccuracy: -1 }), null);
  });

  it('convierte alpha absoluto de Android en grados desde el norte', () => {
    assert.equal(orientacionDesdeLectura({ alpha: 0, absolute: true }), 0);
    assert.equal(orientacionDesdeLectura({ alpha: 90, absolute: true }), 270);
    assert.equal(orientacionDesdeLectura({ alpha: 270, absolute: true }, 90), 180);
  });

  it('no inventa una orientación sin datos absolutos', () => {
    assert.equal(orientacionDesdeLectura({ alpha: 90, absolute: false }), null);
    assert.equal(orientacionDesdeLectura({ alpha: null, absolute: true }), null);
    assert.equal(orientacionDesdeLectura({}), null);
  });

  it('suaviza sin romperse al cruzar el norte', () => {
    assert.equal(suavizarOrientacion(null, 370), 10);
    const suavizada = suavizarOrientacion(350, 10, 0.5);
    assert.ok(suavizada > 355 || suavizada < 5, `${suavizada} debería estar cerca de 0`);
    cerca(suavizarOrientacion(90, 90), 90, 1e-9);
  });
});

describe('cono de orientación en el mapa', () => {
  it('desplaza un punto en el rumbo y la distancia pedidos', () => {
    const destino = desplazarPunto(JARDIN, 45, 20);
    cerca(distanciaMetros(JARDIN, destino), 20, 0.2);
    cerca(rumboGrados(JARDIN, destino), 45, 0.5);
  });

  it('abre el cono hacia la orientación del teléfono', () => {
    const cono = conoOrientacion(JARDIN, 90, 18, 60, 6);
    assert.equal(cono.length, 8);
    assert.deepEqual(cono[0], JARDIN);
    cerca(rumboGrados(JARDIN, cono[1]), 60, 0.5);
    cerca(rumboGrados(JARDIN, cono[4]), 90, 0.5);
    cerca(rumboGrados(JARDIN, cono[7]), 120, 0.5);
  });
});
