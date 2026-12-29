import assert from 'node:assert/strict';
import { createServer, get } from 'node:http';
import type { AddressInfo } from 'node:net';
import { test } from 'node:test';
import { configurarProxyOficial, cortarSinRespuesta } from '../proxyOficial.ts';

const env = {
  VITE_BACKEND_URL: 'https://geoparques.robleaustral.cl/geo-recursos/',
  VITE_BACKEND_URL3: 'https://geoparques.robleaustral.cl/geo-visitante',
};

test('desarrollo mock y build no sustituyen las URLs de las APIs', () => {
  assert.deepEqual(configurarProxyOficial({}, false), { define: {}, proxy: {} });
});

test('cada API conserva su ruta base y la consulta después del proxy local', () => {
  const config = configurarProxyOficial(env, true);
  for (const [variable, recurso] of [['VITE_BACKEND_URL', 'recursos'], ['VITE_BACKEND_URL3', 'visitante']]) {
    const prefijo = JSON.parse(config.define[`import.meta.env.${variable}`]) as string;
    const opciones = config.proxy[`^${prefijo}(?:/|$)`];
    const ruta = opciones.rewrite?.(`${prefijo}/api/fichas?idioma=es`);
    assert.ok(ruta);
    assert.equal(String(opciones.target) + ruta, `https://geoparques.robleaustral.cl/geo-${recurso}/api/fichas?idioma=es`);
    assert.equal(opciones.changeOrigin, true);
    assert.equal(new RegExp(Object.keys(config.proxy).find(key => key.includes(prefijo)) || '^$').test(`${prefijo}-otra-ruta/api`), false);
  }
});

test('una configuración oficial incompleta falla al arrancar', () => {
  assert.throws(() => configurarProxyOficial({ VITE_BACKEND_URL: env.VITE_BACKEND_URL }, true));
  for (const url of ['file:///tmp/api', 'https://usuario:clave@ejemplo.cl/api', 'https://ejemplo.cl/api?token=privado']) {
    assert.throws(() => configurarProxyOficial({ ...env, VITE_BACKEND_URL: url }, true), /VITE_BACKEND_URL/);
  }
});

test('solo lectura: los envíos no llegan a las APIs oficiales', () => {
  const metodos = ['GET', 'HEAD', 'OPTIONS', 'POST', 'PUT', 'PATCH', 'DELETE', undefined];
  for (const { bypass } of Object.values(configurarProxyOficial({ ...env, GEO_SOLO_LECTURA: '1' }, true).proxy)) {
    assert.ok(bypass);
    const pasan = metodos.filter((method) => bypass({ method } as Parameters<typeof bypass>[0], undefined, {}) !== false);
    assert.deepEqual(pasan, ['GET', 'HEAD', 'OPTIONS']);
  }
  for (const { bypass } of Object.values(configurarProxyOficial(env, true).proxy)) assert.equal(bypass, undefined);
});

test('una API que no contesta se corta y no retiene la conexión del navegador', async () => {
  const servidor = createServer((consulta, respuesta) => { if (consulta.url === '/lista') respuesta.end('ok'); });
  await new Promise<void>((listo) => { servidor.listen(0, '127.0.0.1', listo); });
  const base = `http://127.0.0.1:${(servidor.address() as AddressInfo).port}`;
  const pedir = (ruta: string) => new Promise<string>((resolver) => {
    const consulta = get(base + ruta, (respuesta) => { respuesta.resume(); respuesta.on('end', () => resolver('ok')); });
    consulta.on('error', ({ message }) => resolver(message));
    cortarSinRespuesta(consulta, 50);
  });
  assert.equal(await pedir('/lista'), 'ok');
  assert.match(await pedir('/muda'), /no respondió/);
  servidor.closeAllConnections();
  servidor.close();
});
