import assert from 'node:assert/strict';
import { test } from 'node:test';
import { explicarTaxon, GLOSARIO_TAXONES, mismoTaxon } from './glosarioTaxones.ts';

test('cada grupo tiene explicación en español e inglés, breve y sin espacios sobrantes', () => {
  for (const [nombre, { es, en }] of Object.entries(GLOSARIO_TAXONES)) {
    for (const texto of [es, en]) {
      assert.ok(texto.length > 20 && texto.length <= 220, `${nombre}: largo ${texto.length}`);
      assert.equal(texto, texto.trim(), `${nombre}: espacios al borde`);
    }
  }
});

test('busca sin importar mayúsculas, tildes ni espacios', () => {
  assert.equal(explicarTaxon(' plantae ', 'es'), GLOSARIO_TAXONES.Plantae.es);
  assert.equal(explicarTaxon('EUDICOTILEDONEAS', 'es'), GLOSARIO_TAXONES['Eudicotiledóneas'].es);
  assert.equal(explicarTaxon('Fagaceae', 'en-US'), GLOSARIO_TAXONES.Fagaceae.en);
});

test('sin explicación devuelve null', () => {
  assert.equal(explicarTaxon('Nothofagus', 'es'), null);
  assert.equal(explicarTaxon(undefined, 'es'), null);
  assert.equal(explicarTaxon('', 'es'), null);
});

test('mismoTaxon compara sin mayúsculas ni tildes y no iguala vacíos', () => {
  assert.ok(mismoTaxon('Eudicotiledóneas', 'eudicotiledoneas'));
  assert.ok(!mismoTaxon('Fagaceae', 'Fabaceae'));
  assert.ok(!mismoTaxon(undefined, undefined));
});
