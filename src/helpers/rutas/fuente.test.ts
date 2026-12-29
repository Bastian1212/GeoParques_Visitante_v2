import test from 'node:test';
import assert from 'node:assert/strict';
import { fuenteSupabase, pedirSenderosSupabase } from './fuente.ts';

test('usa Supabase solo con dirección segura y clave publicable', (t) => {
  t.mock.method(console, 'error', () => {});
  assert.deepEqual(fuenteSupabase(' https://x.supabase.co/ ', 'sb_publishable_1'), { url: 'https://x.supabase.co', clave: 'sb_publishable_1' });
  assert.equal(fuenteSupabase(undefined, undefined), null);
  assert.equal(fuenteSupabase('', ''), null);
  assert.equal(fuenteSupabase('https://x.supabase.co', ''), null);
  assert.equal(fuenteSupabase('http://x.supabase.co', 'sb_publishable_1'), null);
  assert.equal(fuenteSupabase('https://x.supabase.co', 'sb_secret_1'), null, 'una clave secreta nunca se usa en el navegador');
});

test('pide solo lo publicado, sin seguir redirecciones, y avisa si falla', async () => {
  const pedidos: [string, RequestInit][] = [];
  const responder = (estado: number) => (async (url: string, opciones: RequestInit) => {
    pedidos.push([url, opciones]);
    return new Response('[{"_id":"1"}]', { status: estado });
  }) as unknown as typeof fetch;
  const fuente = { url: 'https://x.supabase.co', clave: 'sb_publishable_1' };
  assert.deepEqual(await pedirSenderosSupabase(fuente, responder(200)), [{ _id: '1' }]);
  const [url, opciones] = pedidos[0];
  assert.equal(url, 'https://x.supabase.co/rest/v1/senderos?select=_id,name,description,difficulty,distance,duration,translations,path,stops,interludes&publicado=is.true&order=_id');
  assert.deepEqual(opciones.headers, { apikey: 'sb_publishable_1' });
  assert.equal(opciones.redirect, 'error');
  await assert.rejects(pedirSenderosSupabase(fuente, responder(401)), /401/);
});
