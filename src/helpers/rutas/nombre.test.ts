import assert from 'node:assert/strict';
import test from 'node:test';
import { partesNombre } from './nombre.ts';

test('separa el árbol, su nombre científico y el resto', () => {
  assert.deepEqual(partesNombre('Jardín Selva Valdiviana - Olivillo (Aextoxicon punctatum)'), { titulo: 'Olivillo', cientifico: 'Aextoxicon punctatum', detalle: 'Jardín Selva Valdiviana' });
  assert.deepEqual(partesNombre('Alerce Patagónico (Fitzroya cupressoides) - En Peligro'), { titulo: 'Alerce Patagónico', cientifico: 'Fitzroya cupressoides', detalle: 'En Peligro' });
});

test('un nombre sin especie queda completo', () => {
  for (const nombre of ['Río Cau Cau', 'Inicio - Bienvenidos al Jardín Botánico UACh', 'Mirador (cerrado)', '(Luma apiculata)', '']) {
    assert.deepEqual(partesNombre(nombre), { titulo: nombre, cientifico: '', detalle: '' });
  }
});
