import test from 'node:test';
import assert from 'node:assert/strict';
import { conCopias, fotosDeG02, tipoDeImagen } from './fotos.ts';

const G02 = 'https://g02.test/geo';
const datos = [{ _id: '1', images: [`${G02}/api/image/a-1.108Z.jpg`, `${G02}/api/image/b.JPG`, 'https://otro.test/api/image/a-1.108Z.jpg'], description: `ver "${G02}/api/image/../x.jpg"` }];

test('reconoce solo las fotos del servidor de G02', () => {
  assert.deepEqual(fotosDeG02([datos, datos], G02), ['a-1.108Z.jpg', 'b.JPG']);
  assert.deepEqual(fotosDeG02(datos, 'https://g02xtest/geo'), []);
});

test('cambia la dirección solo si la copia existe y no toca nada más', () => {
  const nuevos = conCopias(datos, G02, 'https://x.supabase.co', new Set(['b.JPG']));
  assert.equal(nuevos[0].images[1], 'https://x.supabase.co/storage/v1/object/public/fotos-especies/g02/b.JPG');
  assert.deepEqual({ ...nuevos[0], images: [nuevos[0].images[0], nuevos[0].images[2]] }, { ...datos[0], images: [datos[0].images[0], datos[0].images[2]] });
  assert.deepEqual(conCopias(datos, G02, 'https://x.supabase.co', new Set()), datos);
});

test('el tipo sale de los bytes', () => {
  assert.equal(tipoDeImagen(Uint8Array.of(0xff, 0xd8, 0xff, 0xe0)), 'image/jpeg');
  assert.equal(tipoDeImagen(new TextEncoder().encode('RIFF1234WEBPVP8 ')), 'image/webp');
  assert.equal(tipoDeImagen(new TextEncoder().encode('<!doctype html>')), null);
});
