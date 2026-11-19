import assert from 'node:assert/strict';
import { esRegistro, esUrlLocal } from './config.ts';

const base = new URL(process.env.GEO_DOCKER_QA_URL || 'http://127.0.0.1:15005');
assert.ok(esUrlLocal(base.href) && base.pathname === '/' && !base.search && !base.hash, 'GEO_DOCKER_QA_URL debe ser un origen local, sin ruta ni credenciales');
const comprobaciones: string[] = [];

async function obtener(ruta: string, headers?: Record<string, string>): Promise<Response> {
  const url = new URL(ruta, base);
  assert.equal(url.origin, base.origin, 'La comprobación consulta únicamente el contenedor local');
  return fetch(url, { headers, signal: AbortSignal.timeout(30000) });
}

const salud = await obtener('/healthz');
assert.equal(salud.status, 200);
assert.equal((await salud.text()).trim(), 'ok');
comprobaciones.push('healthcheck en el puerto interno 5005');

const principal = await obtener('/');
assert.equal(principal.status, 200);
assert.match(principal.headers.get('content-type') || '', /text\/html/);
const html = await principal.text();
assert.match(html, /id="root"/);
for (const ruta of ['/especies', '/mapa', '/mapa/ficha-arbol/6650a10000000000000000a1', '/geo-blog/6650f20000000000000000a1']) {
  const respuesta = await obtener(ruta);
  assert.equal(respuesta.status, 200, ruta);
  assert.equal(await respuesta.text(), html, `Fallback SPA para ${ruta}`);
  assert.match(respuesta.headers.get('cache-control') || '', /no-cache/);
}
comprobaciones.push('Inicio y recarga de rutas SPA, incluido el QR impreso');

const rutaJs = /<script[^>]+src="([^"]+\.js)"/.exec(html)?.[1];
assert.ok(rutaJs);
assert.ok(rutaJs.startsWith('/assets/'));
const js = await obtener(rutaJs);
assert.equal(js.status, 200);
assert.match(js.headers.get('cache-control') || '', /immutable/);
let codigoPrincipal = await js.text();
// El HTML puede cargar primero el runtime de Rolldown y después el código de la app.
const modulos = new Set([...html.matchAll(/\b(?:src|href)="([^"]+\.js)"/g)].map(coincidencia => coincidencia[1]));
for (const ruta of modulos) {
  if (ruta === rutaJs || !ruta.startsWith('/assets/')) continue;
  const modulo = await obtener(ruta);
  assert.equal(modulo.status, 200);
  codigoPrincipal += await modulo.text();
}
const inexistente = await obtener('/assets/no-existe-qa.js');
assert.equal(inexistente.status, 404);
assert.doesNotMatch(inexistente.headers.get('cache-control') || '', /immutable/);
comprobaciones.push('assets con hash cacheados y recurso inexistente devuelve 404');

const worker = await obtener('/sw.js');
assert.equal(worker.status, 200);
assert.match(worker.headers.get('cache-control') || '', /no-cache/);
const precache = await worker.text();
const wasm = /"([^"\s]+\.wasm)"/.exec(precache)?.[1];
assert.ok(wasm, 'El lector QR debe incluir su decodificador WASM en el precache');
const decoder = await obtener(wasm);
assert.equal(decoder.status, 200);
assert.match(decoder.headers.get('content-type') || '', /application\/wasm/);
await decoder.arrayBuffer();
comprobaciones.push('service worker actualizable y WASM del escáner con MIME correcto');

const encontrarVideo = (codigo: string) => /\/assets\/[^"'`\s]+\.mp4/.exec(codigo)?.[0];
let video = encontrarVideo(codigoPrincipal);
// El hero puede compartir un chunk distinto del punto de entrada según la plataforma.
for (const coincidencia of precache.matchAll(/"([^"\s]+\.js)"/g)) {
  if (video) break;
  const respuesta = await obtener(coincidencia[1]);
  assert.equal(respuesta.status, 200);
  video = encontrarVideo(await respuesta.text());
}
assert.ok(video, 'El hero debe conservar su video de producción');
const fragmento = await obtener(new URL(video, new URL(rutaJs, base)).href, { Range: 'bytes=0-31' });
assert.equal(fragmento.status, 206);
assert.match(fragmento.headers.get('content-type') || '', /video\/mp4/);
assert.equal((await fragmento.arrayBuffer()).byteLength, 32);
comprobaciones.push('video del hero admite lectura parcial con Range');

const apis: Array<{ ruta: string; estado: number; registros: number }> = [];
for (const ruta of ['/geo-recursos/api/fichas', '/geo-recursos/api/arboles-habilitados', '/geo-visitante/api-geo-info/info-vista-inicial/portada-inicial/es']) {
  const respuesta = await obtener(ruta);
  assert.ok(respuesta.ok, `${ruta}: HTTP ${respuesta.status}`);
  assert.match(respuesta.headers.get('content-type') || '', /application\/json/);
  const cuerpo: unknown = await respuesta.json();
  assert.ok(esRegistro(cuerpo) && cuerpo.status !== false && Array.isArray(cuerpo.data));
  apis.push({ ruta, estado: respuesta.status, registros: cuerpo.data.length });
}
comprobaciones.push('las dos APIs oficiales responden como mismo origen, solo GET');
console.log(JSON.stringify({ suite: 'docker-produccion', status: 'PASS', base: base.origin, checks: comprobaciones, apis }, null, 2));
