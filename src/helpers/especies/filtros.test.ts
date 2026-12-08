import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { FILTROS_VACIOS, contarFiltros, descripcionEspecie, enlaceSeguro, filtrarEspecies, formaDeVida, idEspecieValido, opcionesFiltros } from './filtros.ts';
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
test('forma de vida solo acepta los códigos conocidos', () => {
  assert.equal(formaDeVida(fichas[0]), 'arbol-deciduo');
  for (const lifeForm of ['arbol', 'Trepadora', '', undefined]) assert.equal(formaDeVida({ lifeForm }), null);
  assert.equal(formaDeVida(null), null);
});
test('descripción en el idioma de la app, con respaldo al otro idioma', () => {
  const roble = fichas.find((ficha: { binomialName: string }) => ficha.binomialName === 'Nothofagus obliqua');
  const coihue = fichas.find((ficha: { binomialName: string }) => ficha.binomialName === 'Nothofagus dombeyi');
  assert.equal(descripcionEspecie(roble, 'en-US')?.idioma, 'en');
  assert.equal(descripcionEspecie(roble, 'es')?.idioma, 'es');
  // Coihue solo tiene español: en inglés se muestra el español marcado como tal.
  assert.equal(descripcionEspecie(coihue, 'en')?.idioma, 'es');
  assert.deepEqual(descripcionEspecie({ description: { en: '  Text  ' } }, 'es'), { texto: 'Text', idioma: 'en' });
  for (const description of [undefined, null, 'texto suelto', ['es'], { es: '   ' }, { es: 3 }]) assert.equal(descripcionEspecie({ description } as never, 'es'), null);
});
