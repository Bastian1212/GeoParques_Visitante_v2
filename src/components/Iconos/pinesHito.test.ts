import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

// Se prueba el módulo puro: pinesHito.js importa Leaflet, que necesita `window` y no carga en Node.
import {
  COLORES_HITO,
  GLIFOS_HITO,
  TIPOS_HITO,
  anclaDePunta,
  svgPinHito,
} from './svgPinHito.ts';

describe('svgPinHito', () => {
  it('arma un SVG con el color del hito para cada tipo válido', () => {
    assert.deepEqual([...TIPOS_HITO], ['arbol', 'info', 'totem', 'mirador']);
    for (const tipo of TIPOS_HITO) {
      const svg = svgPinHito(tipo);
      assert.match(svg, /^<svg [^>]*viewBox="0 0 30 38"/);
      assert.match(svg, /<\/svg>$/);
      assert.ok(svg.includes(`fill="${COLORES_HITO[tipo]}"`), `falta el color de ${tipo}`);
      assert.ok(svg.includes('stroke="#fff" stroke-width="1"'), 'falta el borde blanco del pin');
      assert.ok(svg.includes('<circle cx="15" cy="14.5" r="8.5" fill="#fff"/>'), 'falta el círculo blanco');
    }
  });

  it('usa los colores definidos por el diseño', () => {
    assert.deepEqual({ ...COLORES_HITO }, {
      arbol: '#245C42',
      info: '#1F6FA8',
      totem: '#A8640A',
      mirador: '#7B4BA8',
    });
  });

  it('agrega trazo redondeado solo a los glifos que lo llevan (pino y montañas)', () => {
    assert.ok(svgPinHito('arbol').includes('stroke-width="0.8" stroke-linejoin="round"'));
    assert.ok(svgPinHito('mirador').includes('stroke-width="0.8" stroke-linejoin="round"'));
    assert.ok(!svgPinHito('info').includes('stroke-width="0.8"'));
    assert.ok(!svgPinHito('totem').includes('stroke-width="0.8"'));
  });

  it('respeta el tamaño pedido', () => {
    const svg = svgPinHito('info', { tamano: [28, 36] });
    assert.match(svg, /width="28" height="36"/);
  });

  it('lanza un error claro con tipos inválidos, incluidas claves del prototipo', () => {
    for (const tipo of ['volcan', '', undefined, null, 'constructor', '__proto__', 'toString']) {
      assert.throws(() => svgPinHito(tipo), /Tipo de hito desconocido/);
    }
  });

  it('rechaza tamaños que no sean números positivos (no se interpolan strings)', () => {
    const invalidos = [[28], [0, 36], [-1, 36], [NaN, 36], [Infinity, 36], ['28" onload="x', 36], '28,36', null];
    for (const tamano of invalidos) {
      assert.throws(() => svgPinHito('arbol', { tamano }), /Tamaño de pin inválido/);
    }
  });

  it('no permite modificar la geometría en tiempo de ejecución', () => {
    assert.throws(() => { Object.assign(GLIFOS_HITO.arbol[0].atributos, { d: '<script>' }); }, TypeError);
    assert.throws(() => { Object.assign(COLORES_HITO, { arbol: 'red' }); }, TypeError);
  });
});

describe('anclaDePunta', () => {
  it('ubica la punta del pin en el tamaño nativo del viewBox', () => {
    assert.deepEqual(anclaDePunta([30, 38]), [15, 36]);
  });

  it('calcula el ancla de los tamaños usados en el mapa', () => {
    assert.deepEqual(anclaDePunta([28, 36]), [14, 34]);
    assert.deepEqual(anclaDePunta([36, 46]), [18, 43]);
  });
});
