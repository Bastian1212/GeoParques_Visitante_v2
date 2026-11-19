import assert from 'node:assert/strict';
import { test } from 'node:test';
import { configurarProxyOficial } from '../proxyOficial.ts';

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
