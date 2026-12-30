import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import test from 'node:test';
import { capitulosEn, minutosDeEscucha, urlDeVoz, type CapituloEscrito } from './historia.ts';
import { archivoDe } from '../../../dev/narracion/comun.ts';
import { textoDePantalla } from '../../../dev/narracion/pantalla.ts';

const leer = (ruta: string) => JSON.parse(readFileSync(new URL(`../../../${ruta}`, import.meta.url), 'utf8'));
const capitulos: CapituloEscrito[] = leer('src/components/historia/capitulos.json');

test('cada capítulo muestra el mismo texto que se graba', () => {
  const grabados = new Map([...leer('dev/narracion/historia.json'), ...leer('dev/narracion/jardin.json')].map((r) => [r._id, r]));
  assert.equal(new Set(capitulos.map(({ id }) => id)).size, capitulos.length);
  for (const { id, nombre, relato } of capitulos) {
    const original = grabados.get(id);
    assert.ok(original, `${id} no está en dev/narracion`);
    assert.deepEqual(nombre, original.name);
    for (const idioma of ['es', 'en'] as const) assert.equal(relato[idioma], textoDePantalla(original.story[idioma], idioma));
  }
});

test('cada foto existe, lleva pie y nombra a quien la tomó si la licencia lo pide', () => {
  for (const { id, foto } of [...capitulos, { id: 'portada', foto: leer('src/components/historia/portada.json') as CapituloEscrito['foto'] }]) {
    assert.ok(existsSync(new URL(`../../assets/historia/${foto.archivo}`, import.meta.url)), `${id}: falta ${foto.archivo}`);
    assert.ok(foto.pie.es && foto.pie.en && foto.urlFicha, id);
    if (foto.licencia) assert.ok(foto.autor && foto.urlLicencia, `${id}: falta el autor o el enlace de la licencia`);
  }
});

test('los capítulos salen en el idioma pedido', () => {
  const [primero] = capitulosEn(capitulos, 'en');
  assert.equal(primero.nombre, capitulos[0].nombre.en);
  assert.equal(primero.foto.pie, capitulos[0].foto.pie.en);
});

test('los capítulos nuevos traen la voz grabada con su texto', () => {
  const nuevos = leer('dev/narracion/jardin.json') as { _id: string; story: Record<'es' | 'en', string> }[];
  assert.deepEqual(capitulos.filter(({ voz }) => voz).map(({ id }) => id).sort(), nuevos.map(({ _id }) => _id).sort());
  for (const { _id, story } of nuevos) {
    const voz = capitulos.find(({ id }) => id === _id)?.voz;
    // El nombre lleva una huella del texto: si cambia el relato y no se vuelve a grabar, esto falla.
    for (const idioma of ['es', 'en'] as const) assert.equal(voz?.[idioma], archivoDe({ _id, idioma, texto: story[idioma], nombre: '', sendero: '' }, { voz: 'eEyWolF7iBpMA65GbtAm', modelo: 'eleven_v4', formato: 'mp3_44100_64' }));
  }
});

test('la voz se pide al bucket público, y sin Supabase no hay grabación', () => {
  assert.equal(urlDeVoz('es/a.mp3', { url: 'https://x.supabase.co' }), 'https://x.supabase.co/storage/v1/object/public/audios-rutas/es/a.mp3');
  assert.equal(urlDeVoz('es/a.mp3', null), null);
});

test('la duración nunca es cero', () => {
  assert.equal(minutosDeEscucha([{ relato: 'corto' }]), 1);
  assert.equal(minutosDeEscucha([{ relato: 'a'.repeat(4500) }]), 5);
});
