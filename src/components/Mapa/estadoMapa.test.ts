import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { buscarFichas, crearDestino, crearDestinoHito, distanciaAlDestino, validarFichaId } from './estadoMapa.ts';

describe('estado del mapa', () => {
  it('valida un ObjectId completo antes de usar consultas o rutas QR', () => {
    assert.equal(validarFichaId('6650A10000000000000000A1'), '6650a10000000000000000a1');
    for (const valor of [null, [], '../fichas', '6650a10000000000000000a1?guiar=1', '123']) {
      assert.equal(validarFichaId(valor), '');
    }
  });

  it('busca por nombre común o científico sin distinguir tildes', () => {
    const fichas = [{ _id: 'ficha1', images: [], commonName: ['Árbol de prueba'], binomialName: 'Nothofagus test' }, { _id: 'ficha2', images: [], binomialName: '', commonName: ['Canelo'] }];
    assert.equal(buscarFichas(fichas, 'arbol')[0], fichas[0]);
    assert.equal(buscarFichas(fichas, 'nothofagus')[0], fichas[0]);
    assert.equal(buscarFichas(fichas, 'inexistente').length, 0);
  });

  it('elige el árbol explícito aunque otro esté más cerca y cuenta solo geometrías válidas de la especie', () => {
    const inicio = { lat: -39.804, lng: -73.25 };
    const arboles = [
      { _id: 'cercano', treeCard: 'ficha', geometry: { type: 'Point', coordinates: [-73.25, -39.8041] } },
      { _id: 'elegido', treeCard: 'ficha', geometry: { type: 'Point', coordinates: [-73.25, -39.8048] } },
      { _id: 'otra-especie', treeCard: 'otra', geometry: { type: 'Point', coordinates: [-73.25, -39.804] } },
      { _id: 'invalido', treeCard: 'ficha', geometry: { type: 'Point', coordinates: [Number.NaN, -39.804] } },
    ];
    const destino = crearDestino(inicio, arboles, 'ficha', 'elegido');
    assert.ok(destino);
    assert.equal(destino.arbol, arboles[1]);
    assert.deepEqual(destino.punto, { lat: -39.8048, lng: -73.25 });
    assert.ok(destino.distancia > 80);
    assert.equal(destino.distanciaInicial, destino.distancia);
    assert.equal(destino.fichaId, 'ficha');
    assert.equal(destino.total, 2);
  });

  it('conserva el destino capturado al actualizar GPS y nunca cambia al árbol más próximo', () => {
    const inicio = { lat: -39.804, lng: -73.25 };
    const arboles = [
      { _id: 'a', treeCard: 'ficha', geometry: { type: 'Point', coordinates: [-73.25, -39.8041] } },
      { _id: 'b', treeCard: 'ficha', geometry: { type: 'Point', coordinates: [-73.25, -39.8048] } },
    ];
    const destino = crearDestino(inicio, arboles, 'ficha', 'b');
    assert.ok(destino);
    const snapshot = structuredClone(destino);
    const nuevaPosicion = { lat: -39.8041, lng: -73.25 };
    assert.equal(crearDestino(nuevaPosicion, arboles, 'ficha', 'b')?.arbol._id, 'b');
    const distancia = distanciaAlDestino(nuevaPosicion, destino);
    assert.ok(distancia !== null && distancia > 70 && distancia < destino.distanciaInicial);
    assert.deepEqual(destino, snapshot);
    assert.equal(distanciaAlDestino(destino.punto, destino), 0);
  });

  it('rechaza IDs ausentes, inexistentes o de otra especie sin elegir un sustituto', () => {
    const posicion = { lat: -39.804, lng: -73.25 };
    const arboles = [
      { _id: 'a', treeCard: 'ficha', geometry: { type: 'Point', coordinates: [-73.25, -39.8041] } },
      { _id: 'b', treeCard: 'otra', geometry: { type: 'Point', coordinates: [-73.25, -39.8048] } },
    ];
    assert.equal(crearDestino(posicion, arboles, 'ficha', ''), null);
    assert.equal(crearDestino(posicion, arboles, '', 'a'), null);
    assert.equal(crearDestino(posicion, arboles, 'ficha', 'inexistente'), null);
    assert.equal(crearDestino(posicion, arboles, 'ficha', 'b'), null);
    assert.equal(crearDestino(posicion, [], 'ficha', 'a'), null);
    // Cubre también consumidores JavaScript que todavía omitan el cuarto argumento obligatorio.
    assert.equal(Reflect.apply(crearDestino, undefined, [posicion, arboles, 'ficha']), null);
  });

  it('rechaza posiciones GPS y geometrías inválidas', () => {
    const arboles = [{ _id: 'a', treeCard: 'ficha', geometry: { type: 'Point', coordinates: [-73.25, -39.8041] } }];
    for (const posicion of [null, { lat: Number.NaN, lng: 0 }, { lat: 0, lng: Number.POSITIVE_INFINITY }, { lat: 91, lng: 0 }, { lat: 0, lng: 181 }]) {
      assert.equal(crearDestino(posicion, arboles, 'ficha', 'a'), null);
    }
    for (const coordinates of [[], [0], [181, 0], [0, 91], [Number.NaN, 0], [0, Number.POSITIVE_INFINITY]]) {
      const invalidos = [{ _id: 'invalido', treeCard: 'ficha', geometry: { type: 'Point', coordinates } }, ...arboles];
      assert.equal(crearDestino({ lat: 0, lng: 0 }, invalidos, 'ficha', 'invalido'), null);
    }
    assert.equal(distanciaAlDestino(null, null), null);
  });

  it('guía a tótems y miradores con coordenadas válidas, nunca a hitos informativos', () => {
    const inicio = { lat: -39.804, lng: -73.25 };
    const info = { _id: '6B15CA374D6F34BB54D24C8E', name: 'Tótem', geometry: { type: 'Point', coordinates: [-73.25128, -39.803945] } };
    const totem = { tipo: 'totem' as const, tipoFicha: 'TotemCard' as const, info };
    const destino = crearDestinoHito(inicio, totem);
    assert.ok(destino);
    assert.equal(destino.tipo, 'hito');
    assert.equal(destino.clave, 'totem:6b15ca374d6f34bb54d24c8e');
    assert.equal(destino.hito, totem);
    assert.deepEqual(destino.punto, { lat: -39.803945, lng: -73.25128 });
    assert.equal(destino.distanciaInicial, destino.distancia);
    assert.equal(crearDestinoHito(inicio, { ...totem, tipo: 'mirador', tipoFicha: 'ViewpointCard' })?.clave, 'mirador:6b15ca374d6f34bb54d24c8e');
    // Informativo, árbol, sin id válido, sin coordenadas o sin GPS: sin destino.
    assert.equal(crearDestinoHito(inicio, { ...totem, tipo: 'info', tipoFicha: 'InfoCard' }), null);
    assert.equal(crearDestinoHito(inicio, { ...totem, tipo: 'arbol', tipoFicha: 'TreeCard' }), null);
    assert.equal(crearDestinoHito(inicio, { ...totem, info: { ...info, _id: '../mapa' } }), null);
    assert.equal(crearDestinoHito(inicio, { ...totem, info: { ...info, geometry: { type: 'Point', coordinates: [Number.NaN, 0] } } }), null);
    assert.equal(crearDestinoHito(null, totem), null);
    assert.equal(crearDestinoHito(inicio, null), null);
  });

  it('el destino de un árbol se identifica con una clave propia', () => {
    const arboles = [{ _id: 'a', treeCard: 'ficha', geometry: { type: 'Point', coordinates: [-73.25, -39.8041] } }];
    const destino = crearDestino({ lat: -39.804, lng: -73.25 }, arboles, 'ficha', 'a');
    assert.equal(destino?.tipo, 'arbol');
    assert.equal(destino?.clave, 'arbol:a');
  });
});
