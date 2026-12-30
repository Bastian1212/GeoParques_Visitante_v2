import assert from 'node:assert/strict';
import test from 'node:test';
import { textoDePantalla } from '../narracion/pantalla.ts';

test('en pantalla los años y medidas van con cifras', () => {
  assert.equal(textoDePantalla('Se fundó en mil novecientos cincuenta y cinco. Tiene más de novecientos cincuenta árboles.', 'es'), 'Se fundó en 1955. Tiene más de 950 árboles.');
  assert.equal(textoDePantalla('Hacia el año dos mil. En dos mil siete. Vive más de dos mil años.', 'es'), 'Hacia el año 2000. En 2007. Vive más de 2.000 años.');
  assert.equal(textoDePantalla('Fue el año dos mil siete, con el incendio.', 'es'), 'Fue el año 2007, con el incendio.');
  assert.equal(textoDePantalla('Mide entre veinte y treinta metros; tres mil seiscientos años.', 'es'), 'Mide entre 20 y 30 metros; 3.600 años.');
  assert.equal(textoDePantalla('In nineteen fifty-five. More than two thousand years, forty-five meters.', 'en'), 'In 1955. More than 2,000 years, 45 meters.');
  assert.equal(textoDePantalla('El veintidós de mayo, treinta y dos hectáreas.', 'es'), 'El 22 de mayo, 32 hectáreas.');
  assert.equal(textoDePantalla('The twenty-second of May, thirty-two hectares.', 'en'), 'The 22nd of May, 32 hectares.');
});

test('las décadas en español y las palabras que contienen un número no cambian', () => {
  assert.equal(textoDePantalla('Los años ochenta y noventa. Los años setenta y ochenta. Son cuatro partes.', 'es'), 'Los años ochenta y noventa. Los años setenta y ochenta. Son cuatro partes.');
  assert.equal(textoDePantalla('The nineteen eighties and nineties. Often tended, sixty-one.', 'en'), 'The 1980s and 1990s. Often tended, sixty-one.');
});
