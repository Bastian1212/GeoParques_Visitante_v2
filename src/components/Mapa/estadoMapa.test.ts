import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { buscarFichas, crearDestino, distanciaAlDestino, validarFichaId } from './estadoMapa.ts';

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

  it('mantiene fijo el destino aunque otro árbol pase a estar más cerca', () => {
    const inicio = { lat: -39.804, lng: -73.25 };
    const arboles = [
      { _id: 'a', treeCard: 'ficha', geometry: { type: 'Point', coordinates: [-73.25, -39.8041] } },
      { _id: 'b', treeCard: 'ficha', geometry: { type: 'Point', coordinates: [-73.25, -39.8048] } },
    ];
    const destino = crearDestino(inicio, arboles, 'ficha');
    assert.ok(destino);
    assert.equal(destino.arbol._id, 'a');
    const nuevaPosicion = { lat: -39.8048, lng: -73.25 };
    assert.equal(crearDestino(nuevaPosicion, arboles, 'ficha')?.arbol._id, 'b');
    const distancia = distanciaAlDestino(nuevaPosicion, destino);
    assert.ok(distancia !== null && distancia > 70);
    assert.equal(destino.arbol._id, 'a');
    assert.ok(destino.distanciaInicial > 0);
  });

  it('no propone un recorrido sin posición o sin árboles de la especie', () => {
    assert.equal(crearDestino(null, [], 'ficha'), null);
    assert.equal(crearDestino({ lat: 0, lng: 0 }, [], 'ficha'), null);
    assert.equal(distanciaAlDestino(null, null), null);
  });
});
