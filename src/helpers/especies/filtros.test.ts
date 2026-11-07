import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { FILTROS_VACIOS, contarFiltros, enlaceSeguro, filtrarEspecies, idEspecieValido, opcionesFiltros } from './filtros.ts';
const fichas = JSON.parse(readFileSync(new URL('../../../dev/mock-api/fixtures/fichas.json', import.meta.url), 'utf8'));
test('búsqueda por nombres comunes y científicos sin distinguir tildes', () => {
  assert.equal(filtrarEspecies(fichas, { busqueda: 'RaUlI' }).length, 0);
  assert.ok(filtrarEspecies(fichas, { busqueda: 'Nothofagus' }).length >= 2);
  assert.equal(filtrarEspecies([{ commonName: ['Árbol mágico'] }], { busqueda: 'arbol magico' }).length, 1);
});
test('combina OR dentro de un filtro y AND entre campos y origen', () => {
  const filtros = { ...FILTROS_VACIOS, familia: ['Nothofagaceae'], follaje: ['Árbol caducifolio', 'Árbol siempreverde'] };
  assert.equal(filtrarEspecies(fichas, { filtros, origen: 'nativas' }).length, 2);
  assert.equal(filtrarEspecies(fichas, { filtros, origen: 'introducidas' }).length, 0);
  assert.equal(contarFiltros(filtros), 3);
});
test('opciones extraídas de datos y clasificación de origen excluida de follaje', () => {
  const opciones = opcionesFiltros(fichas);
  assert.deepEqual(opciones.follaje, ['Árbol caducifolio', 'Árbol siempreverde']);
  assert.equal(opciones.sector.length, 3);
  assert.equal(filtrarEspecies([null, {}, { commonName: undefined }], { busqueda: 'roble' }).length, 0);
});
test('anexos y navegación rechazan protocolos y IDs inesperados', () => {
  for (const valor of ['javascript:alert(1)', 'data:text/html,hi', 'https://user:pass@example.com', 'roto', null]) assert.equal(enlaceSeguro(valor), null);
  assert.deepEqual(enlaceSeguro('https://example.com/info'), { href: 'https://example.com/info', dominio: 'example.com' });
  assert.equal(idEspecieValido(fichas[0]._id), true);
  for (const id of ['123', '../mapa', null]) assert.equal(idEspecieValido(id), false);
});
