import type { Position, GPSPosition } from '../../types.ts';
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { pinesSinTaparse } from './pines.ts';

import { CONFIG_GEO } from './config.ts';
import {
  distanciaMetros,
  minutosCaminando,
  posicionDeArbol,
  puntoCardinal,
  rumboGrados,
  puntosCercaDe,
} from './distancia.ts';
import { crearFiltroPosicion } from './suavizado.ts';
import {
  agruparPorEspecie,
  arbolMasCercanoDeEspecie,
  avanceRecorrido,
  calcularCercanos,
} from './cercania.ts';

// Jardín Botánico UACh, Valdivia.
const JARDIN = { lat: -39.804092, lng: -73.250130 };

function desplazar(origen: Position, norteM: number, esteM: number) {
  return {
    lat: origen.lat + norteM / 111320,
    lng: origen.lng + esteM / (111320 * Math.cos((origen.lat * Math.PI) / 180)),
  };
}

function arbol(id: string, punto: Position, treeCard = 'ficha-roble') {
  return { _id: id, treeCard, geometry: { type: 'Point', coordinates: [punto.lng, punto.lat] } };
}

const cerca = (valor: number, esperado: number, tolerancia: number) =>
  assert.ok(Math.abs(valor - esperado) <= tolerancia, `${valor} no está a ±${tolerancia} de ${esperado}`);

describe('distancia', () => {
  it('mide 0 m entre el mismo punto', () => {
    assert.equal(distanciaMetros(JARDIN, JARDIN), 0);
  });

  it('mide distancias cortas dentro del parque con error menor a 1 m', () => {
    cerca(distanciaMetros(JARDIN, desplazar(JARDIN, 50, 0)), 50, 1);
    cerca(distanciaMetros(JARDIN, desplazar(JARDIN, 0, 30)), 30, 1);
  });

  it('calcula el rumbo y el punto cardinal', () => {
    cerca(rumboGrados(JARDIN, desplazar(JARDIN, 100, 0)), 0, 0.5);
    cerca(rumboGrados(JARDIN, desplazar(JARDIN, 0, 100)), 90, 0.5);
    assert.equal(puntoCardinal(rumboGrados(JARDIN, desplazar(JARDIN, 100, 100))), 'noreste');
    assert.equal(puntoCardinal(359), 'norte');
    assert.equal(puntoCardinal(-90), 'oeste');
  });

  it('estima minutos caminando con un mínimo de 1', () => {
    assert.equal(minutosCaminando(85, CONFIG_GEO.velocidadCaminataMs), 1);
    assert.equal(minutosCaminando(300, CONFIG_GEO.velocidadCaminataMs), 4);
  });

  it('lee la geometría GeoJSON del árbol como [lng, lat]', () => {
    assert.deepEqual(posicionDeArbol(arbol('a', JARDIN)), JARDIN);
    assert.equal(posicionDeArbol({ geometry: { coordinates: ['x', 1] } }), null);
    assert.equal(posicionDeArbol({}), null);
  });
});

describe('cercanía', () => {
  const opciones = { radioEntradaM: 50, margenSalidaM: 15 };
  const arboles = [
    arbol('a10', desplazar(JARDIN, 10, 0)),
    arbol('a45', desplazar(JARDIN, 0, 45), 'ficha-canelo'),
    arbol('a58', desplazar(JARDIN, -58, 0), 'ficha-ulmo'),
    arbol('a70', desplazar(JARDIN, 70, 0), 'ficha-ulmo'),
    arbol('a200', desplazar(JARDIN, 200, 0)),
    { _id: 'roto', geometry: { coordinates: [] } },
  ];

  it('incluye solo los árboles dentro del radio, del más cercano al más lejano', () => {
    const ids = calcularCercanos(JARDIN, arboles, opciones).map(({ arbol: a }) => a._id);
    assert.deepEqual(ids, ['a10', 'a45']);
  });

  it('mantiene un árbol que ya estaba mientras no supere radio + margen (histéresis)', () => {
    const ids = calcularCercanos(JARDIN, arboles, opciones, new Set(['a58', 'a70'])).map(({ arbol: a }) => a._id);
    assert.deepEqual(ids, ['a10', 'a45', 'a58']);
  });

  it('no calcula nada sin posición', () => {
    assert.deepEqual(calcularCercanos(null, arboles, opciones), []);
  });

  it('agrupa por especie con el árbol más cercano y la cantidad', () => {
    const lista = [
      { arbol: arbol('r1', JARDIN), distancia: 12 },
      { arbol: arbol('c1', JARDIN, 'ficha-canelo'), distancia: 27 },
      { arbol: arbol('r2', JARDIN), distancia: 40 },
    ];
    const especies = agruparPorEspecie(lista);
    assert.equal(especies.length, 2);
    assert.deepEqual(
      especies.map(({ fichaId, distancia, cantidad }) => ({ fichaId, distancia, cantidad })),
      [
        { fichaId: 'ficha-roble', distancia: 12, cantidad: 2 },
        { fichaId: 'ficha-canelo', distancia: 27, cantidad: 1 },
      ],
    );
  });

  it('encuentra el árbol más cercano de una especie y cuántos hay en el jardín', () => {
    const resultado = arbolMasCercanoDeEspecie(JARDIN, arboles, 'ficha-ulmo');
    assert.ok(resultado);
    assert.equal(resultado.arbol._id, 'a58');
    assert.equal(resultado.total, 2);
    cerca(resultado.distancia, 58, 1);
    assert.equal(arbolMasCercanoDeEspecie(JARDIN, arboles, 'ficha-inexistente'), null);
  });

  it('calcula el avance del recorrido entre 0 y 1', () => {
    cerca(avanceRecorrido(120, 85), 0.29, 0.01);
    assert.equal(avanceRecorrido(0, 10), 0);
    assert.equal(avanceRecorrido(100, 150), 0);
    assert.equal(avanceRecorrido(100, 0), 1);
  });
});

describe('pines que no se tapan', () => {
  it('deja el pin al primero y convierte en punto al que choca', () => {
    const puntos = [{ id: 'cerca', x: 0, y: 0 }, { id: 'pegado', x: 10, y: 5 }, { id: 'al-lado', x: 26, y: 0 }, { id: 'arriba', x: 0, y: -32 }];
    assert.deepEqual([...pinesSinTaparse(puntos)], ['cerca', 'al-lado', 'arriba']);
  });

  it('un árbol sin pin no le quita el lugar a otro', () => {
    const puntos = [{ id: 'a', x: 0, y: 0 }, { id: 'b', x: 20, y: 0 }, { id: 'c', x: 40, y: 0 }];
    assert.deepEqual([...pinesSinTaparse(puntos)], ['a', 'c']);
  });
});

describe('suavizado de lecturas GPS', () => {
  const lectura = (punto: Position, precision: number, tiempo: number): GPSPosition => ({ ...punto, precision, tiempo });

  it('ignora lecturas inválidas o con mala precisión', () => {
    const filtro = crearFiltroPosicion(CONFIG_GEO);
    assert.equal(filtro.agregar({ lat: 'x', lng: 1, precision: 5, tiempo: 0 }).estado, 'invalida');
    const resultado = filtro.agregar(lectura(JARDIN, 120, 0));
    assert.equal(resultado.estado, 'precision-baja');
    assert.equal(resultado.posicion, null);
  });

  it('acerca el promedio a la lectura más precisa', () => {
    const filtro = crearFiltroPosicion(CONFIG_GEO);
    filtro.agregar(lectura(JARDIN, 5, 0));
    const { posicion } = filtro.agregar(lectura(desplazar(JARDIN, 10, 0), 20, 1000));
    assert.ok(posicion);
    const aLaPrecisa = distanciaMetros(posicion, JARDIN);
    assert.ok(aLaPrecisa < 2, `quedó a ${aLaPrecisa} m de la lectura precisa`);
  });

  it('descarta un salto imposible a pie, pero lo acepta si se repite', () => {
    const filtro = crearFiltroPosicion(CONFIG_GEO);
    filtro.agregar(lectura(JARDIN, 8, 0));
    const lejos = desplazar(JARDIN, 200, 0);
    assert.equal(filtro.agregar(lectura(lejos, 8, 1000)).estado, 'salto');
    assert.equal(filtro.agregar(lectura(lejos, 8, 2000)).estado, 'salto');
    const aceptada = filtro.agregar(lectura(lejos, 8, 3000));
    assert.equal(aceptada.estado, 'ok');
    assert.ok(aceptada.posicion);
    cerca(distanciaMetros(aceptada.posicion, lejos), 0, 0.5);
  });

  it('acepta una posición lejana después de una pausa larga sin señal', () => {
    const filtro = crearFiltroPosicion(CONFIG_GEO);
    filtro.agregar(lectura(JARDIN, 8, 0));
    const lejos = desplazar(JARDIN, 80, 0);
    assert.equal(filtro.agregar(lectura(lejos, 8, CONFIG_GEO.ventanaSuavizadoMs + 1000)).estado, 'ok');
  });

  it('acepta el avance normal caminando', () => {
    const filtro = crearFiltroPosicion(CONFIG_GEO);
    filtro.agregar(lectura(JARDIN, 6, 0));
    assert.equal(filtro.agregar(lectura(desplazar(JARDIN, 3, 0), 6, 2000)).estado, 'ok');
    assert.equal(filtro.agregar(lectura(JARDIN, 6, 2000)).estado, 'repetida');
  });
});

it('el encuadre deja fuera los ejemplares de otro campus, salvo que no haya más', () => {
  const cerca = { lat: JARDIN.lat + 0.001, lng: JARDIN.lng };
  const lejos = { lat: JARDIN.lat - 0.027, lng: JARDIN.lng };
  assert.deepEqual(puntosCercaDe(JARDIN, [cerca, lejos], 1000), [cerca]);
  assert.deepEqual(puntosCercaDe(JARDIN, [lejos], 1000), [lejos]);
});
