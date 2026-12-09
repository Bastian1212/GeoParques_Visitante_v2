import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { dividirEnFrases, elegirVoz } from './narracion.ts';

describe('dividirEnFrases', () => {
  it('separa por frases y conserva la puntuación', () => {
    assert.deepEqual(dividirEnFrases('El pehuén vive mil años.  ¿Lo sabías? Es sagrado…'), ['El pehuén vive mil años.', '¿Lo sabías?', 'Es sagrado…']);
  });

  it('un texto sin punto final igual se lee completo', () => {
    assert.deepEqual(dividirEnFrases('Mira su corteza'), ['Mira su corteza']);
  });

  it('parte las frases largas sin cortar palabras', () => {
    const larga = `${'palabra '.repeat(60).trim()}.`;
    const partes = dividirEnFrases(larga);
    assert.ok(partes.length > 1);
    assert.ok(partes.every((parte) => parte.length <= 220));
    assert.equal(partes.join(' '), larga);
  });

  it('un texto vacío no tiene frases', () => {
    assert.deepEqual(dividirEnFrases('   '), []);
  });
});

describe('elegirVoz', () => {
  const voces = [{ lang: 'en-GB' }, { lang: 'es-ES' }, { lang: 'es-MX' }, { lang: 'en-US' }];

  it('prefiere el español latinoamericano', () => {
    assert.deepEqual(elegirVoz(voces, 'es'), { lang: 'es-MX' });
  });

  it('elige inglés de EE. UU. antes que británico', () => {
    assert.deepEqual(elegirVoz(voces, 'en'), { lang: 'en-US' });
  });

  it('acepta cualquier variante si no hay una preferida y null si no hay ninguna', () => {
    assert.deepEqual(elegirVoz([{ lang: 'es_PE' }], 'es'), { lang: 'es_PE' });
    assert.equal(elegirVoz([{ lang: 'fr-FR' }], 'es'), null);
  });
});
