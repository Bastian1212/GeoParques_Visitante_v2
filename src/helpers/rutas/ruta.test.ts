import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dificultadDe, largoTrazado, rutaNarrada, rutasNarradas } from './ruta.ts';

const senderos = JSON.parse(readFileSync(new URL('../../../dev/mock-api/fixtures/senderos.json', import.meta.url), 'utf8'));
const id = (n: number) => n.toString(16).padStart(24, '0');
const punto = (lng: number, lat: number) => ({ type: 'Point', coordinates: [lng, lat] });
const base = () => ({
  _id: id(1),
  name: 'Bosques',
  description: 'Descripción',
  difficulty: 'Fácil',
  duration: { value: 30, unit: 'minutos' },
  translations: { en: { name: 'Forests', description: 'Description' } },
  path: { type: 'LineString', coordinates: [[-73.25, -39.804], [-73.25, -39.804], [-73.2501, -39.8041], [-73.2502, -39.8042]] },
  stops: [
    { _id: id(12), order: 2, name: { es: 'Huala', en: 'Huala' }, story: { es: 'Relato 2', en: 'Story 2' }, geometry: punto(-73.2502, -39.8042) },
    { _id: id(11), order: 1, name: { es: 'Inicio' }, story: { es: 'Relato 1' }, geometry: punto(-73.25, -39.804), images: ['https://x.supabase.co/a.jpg', 'Alerce (1).png', 'javascript:alert(1)', 'http://ejemplo.cl/b.jpg', 'http://127.0.0.1:4010/imagenes/c.jpg'] },
  ] as Record<string, unknown>[], // Datos sin tipar, como llegan de la API.
});

test('arma la ruta en orden, con trazado limpio y largo medido', () => {
  const ruta = rutaNarrada(base(), 'es');
  assert.ok(ruta);
  assert.equal(ruta.nombre, 'Bosques');
  assert.deepEqual(ruta.paradas.map((p) => p.orden), [1, 2]);
  assert.equal(ruta.trazado.length, 3, 'quita el punto repetido seguido');
  assert.deepEqual(ruta.trazado[0], { lat: -39.804, lng: -73.25 });
  assert.equal(ruta.largoM, Math.round(largoTrazado(ruta.trazado)));
  assert.ok(ruta.largoM > 20 && ruta.largoM < 40);
  assert.equal(ruta.dificultad, 'facil');
  assert.equal(ruta.duracionMin, 30);
  assert.deepEqual(ruta.paradas[0].imagenes, ['https://x.supabase.co/a.jpg', 'http://127.0.0.1:4010/imagenes/c.jpg'], 'solo https, o http del propio computador');
});

test('en inglés usa la traducción y, si una parada no la tiene, cae al español', () => {
  const ruta = rutaNarrada(base(), 'en');
  assert.ok(ruta);
  assert.equal(ruta.nombre, 'Forests');
  assert.equal(ruta.descripcion, 'Description');
  assert.deepEqual(ruta.paradas.map((p) => [p.relato, p.idiomaRelato]), [['Relato 1', 'es'], ['Story 2', 'en']]);
  const sinTraduccion = rutaNarrada({ ...base(), translations: undefined }, 'en');
  assert.equal(sinTraduccion?.nombre, 'Bosques');
});

test('descarta paradas inválidas o repetidas sin botar la ruta', () => {
  const datos = base();
  datos.stops.push(
    { _id: id(11), order: 9, name: { es: 'Repetida' }, story: { es: 'x' }, geometry: punto(-73.25, -39.804) },
    { _id: 'no-es-id', order: 3, name: { es: 'Mala' }, story: { es: 'x' }, geometry: punto(-73.25, -39.804) },
    { _id: id(13), order: 4, name: { es: 'Sin relato' }, story: {}, geometry: punto(-73.25, -39.804) },
    { _id: id(14), order: 5, name: { es: 'Fuera del mundo' }, story: { es: 'x' }, geometry: punto(-200, -39.804) },
  );
  assert.deepEqual(rutaNarrada(datos, 'es')?.paradas.map((p) => p.nombre), ['Inicio', 'Huala']);
});

test('no ofrece rutas sin trazado, sin paradas o con datos inválidos', () => {
  assert.equal(rutaNarrada({ ...base(), path: { type: 'LineString', coordinates: [[-73.25, -39.804]] } }, 'es'), null);
  assert.equal(rutaNarrada({ ...base(), path: { type: 'Point', coordinates: [-73.25, -39.804] } }, 'es'), null);
  assert.equal(rutaNarrada({ ...base(), stops: [] }, 'es'), null);
  assert.equal(rutaNarrada({ ...base(), _id: '../x' }, 'es'), null);
  assert.equal(rutaNarrada({ ...base(), name: ' ' }, 'es'), null);
  assert.equal(rutaNarrada(null, 'es'), null);
  assert.equal(rutaNarrada([base()], 'es'), null);
});

test('dificultad como código y duración solo en minutos', () => {
  assert.deepEqual(['Fácil', 'Baja', 'Easy', 'Moderada', 'Difícil', 'Extrema', ''].map(dificultadDe), ['facil', 'facil', 'facil', 'media', 'dificil', null, null]);
  assert.equal(rutaNarrada({ ...base(), duration: { value: 2, unit: 'horas' } }, 'es')?.duracionMin, null);
});

test('los datos de prueba traen rutas narradas y un sendero simple que no lo es', () => {
  const rutas = rutasNarradas(senderos, 'es');
  assert.ok(rutas.length >= 1);
  assert.ok(rutas.length < senderos.length, 'el sendero sin trazado no se ofrece como ruta');
  for (const ruta of rutas) {
    assert.ok(ruta.trazado.length >= 2 && ruta.paradas.length >= 1);
    assert.ok(ruta.paradas.every((p) => p.relato.length > 0));
  }
  assert.ok(rutasNarradas(senderos, 'en').some((ruta) => ruta.paradas.some((p) => p.idiomaRelato === 'es')), 'hay un caso sin traducción para probar el respaldo');
});

test('el audio es el del idioma en que quedó el relato y solo de direcciones seguras', () => {
  const datos = base();
  datos.stops[0].audio = { es: 'https://x.supabase.co/2-es.mp3', en: 'https://x.supabase.co/2-en.mp3' };
  // Inicio no tiene relato en inglés: en inglés cae al español y debe sonar la grabación en español.
  datos.stops[1].audio = { es: 'http://127.0.0.1:4010/audio/1-es.mp3', en: 'https://x.supabase.co/1-en.mp3' };
  assert.deepEqual(rutaNarrada(datos, 'en')?.paradas.map((p) => p.audio), ['http://127.0.0.1:4010/audio/1-es.mp3', 'https://x.supabase.co/2-en.mp3']);
  for (const audio of [undefined, null, 'https://x.supabase.co/a.mp3', { es: 'http://ejemplo.cl/a.mp3' }, { es: 'javascript:alert(1)' }, { en: 'https://x.supabase.co/a.mp3' }]) {
    datos.stops[0].audio = audio;
    assert.equal(rutaNarrada(datos, 'es')?.paradas[1].audio, null);
  }
});

test('las cápsulas inválidas se descartan sin botar la ruta', () => {
  const capsula = (cambios = {}) => ({ _id: 'historia-1', afterStop: 1, name: { es: 'Historia', en: 'Story' }, story: { es: 'Texto', en: 'Text' }, ...cambios });
  const de = (interludes: unknown, idioma = 'es') => rutaNarrada({ ...base(), interludes }, idioma)?.capsulas;
  assert.deepEqual(de([capsula({ audio: { en: 'https://x.supabase.co/h.mp3' } })], 'en'), [{ id: 'historia-1', nombre: 'Story', relato: 'Text', idiomaRelato: 'en', audio: 'https://x.supabase.co/h.mp3', despuesDe: id(11) }]);
  for (const vacias of [undefined, null, {}, 'x', [null, 3]]) assert.deepEqual(de(vacias), []);
  assert.deepEqual(de([
    capsula({ afterStop: 2 }), // Después de la última parada ya no se camina.
    capsula({ afterStop: 7 }),
    capsula({ afterStop: '1' }),
    capsula({ _id: id(11) }), // Mismo id que una parada.
    capsula({ _id: '' }),
    capsula({ story: {} }),
  ]), []);
  assert.equal(de([capsula(), capsula()])?.length, 1, 'repetida');
});
