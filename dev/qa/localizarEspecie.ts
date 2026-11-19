import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import type { Page } from 'playwright';
import type { Tree, TreeCard } from '../../src/types.ts';
import { abrirNavegador, base, protegerRed } from './config.ts';
import { simularGpsYCamara } from './mocks.ts';

export const ROBLE = '6650a10000000000000000a1';
const COIGUE = '6650a10000000000000000a2';
const CANELO = '6650a10000000000000000a3';
export const ROBLES: Tree[] = [
  { _id: '990000000000000000000001', treeCard: ROBLE, geometry: { type: 'Point', coordinates: [-73.2503, -39.8042] } },
  { _id: '990000000000000000000002', treeCard: ROBLE, geometry: { type: 'Point', coordinates: [-73.26, -39.807] } },
];
const CANELOS: Tree[] = [
  { _id: '990000000000000000000003', treeCard: CANELO, geometry: { type: 'Point', coordinates: [-73.249, -39.803] } },
];
const SIN_ARBOLES = 'Esta especie todavía no tiene árboles ubicados en el mapa.';

function aplazar() {
  let liberar: () => void = () => {};
  let finalizar: () => void = () => {};
  const espera = new Promise<void>((resolve) => { liberar = resolve; });
  const terminada = new Promise<void>((resolve) => { finalizar = resolve; });
  return { espera, terminada, liberar, finalizar };
}

async function seleccionar(page: Page, nombre: string): Promise<void> {
  await page.getByRole('searchbox', { name: 'Buscar especie', exact: true }).fill(nombre);
  await page.locator('button').filter({ hasText: new RegExp(`^${nombre}`) }).click();
}

async function esperarArboles(page: Page, nombres: string[], esperados: string[]): Promise<void> {
  await page.waitForFunction(({ nombres, esperados }) => {
    const presentes = [...document.querySelectorAll('.leaflet-marker-icon')]
      .map((elemento) => elemento.getAttribute('title') || '').filter((nombre) => nombres.includes(nombre)).sort();
    const destino = [...esperados].sort();
    return presentes.length === destino.length && presentes.every((nombre, indice) => nombre === destino[indice]);
  }, { nombres, esperados });
}

async function comprobarEncuadre(page: Page, nombre: string, cantidad: number): Promise<void> {
  await page.waitForFunction(({ nombre, cantidad }) => {
    const marcadores = [...document.querySelectorAll('.leaflet-marker-icon')].filter((elemento) => elemento.getAttribute('title') === nombre);
    return marcadores.length === cantidad && marcadores.every((elemento) => {
      const caja = elemento.getBoundingClientRect();
      const encima = document.elementFromPoint(caja.x + caja.width / 2, caja.y + caja.height / 2);
      return caja.x >= 0 && caja.y >= 0 && caja.right <= innerWidth && caja.bottom <= innerHeight
        && encima !== null && (encima === elemento || elemento.contains(encima));
    });
  }, { nombre, cantidad });
}

export async function ejecutarLocalizarEspecie(): Promise<void> {
  const fichas: TreeCard[] = JSON.parse(await readFile(new URL('../mock-api/fixtures/fichas.json', import.meta.url), 'utf8'));
  const globales: Tree[] = JSON.parse(await readFile(new URL('../mock-api/fixtures/arboles.json', import.meta.url), 'utf8'));
  const nombres = fichas.map((ficha) => ficha.commonName?.[0] || ficha.binomialName || '');
  const nombresGlobales = globales.map((arbol) => fichas.find((ficha) => ficha._id === arbol.treeCard)?.commonName?.[0] || '');
  assert.ok(ROBLES.every((arbol) => !globales.some((global) => global._id === arbol._id)), 'Los árboles de la selección deben venir exclusivamente del endpoint por ficha');
  const navegador = await abrirNavegador();
  const externas: string[] = [];
  const errores: string[] = [];
  const resultados: Array<{ viewport: string; solicitudesFiltradas: number }> = [];
  try {
    for (const viewport of [{ width: 375, height: 812 }, { width: 1440, height: 900 }]) {
      const contexto = await navegador.newContext({ viewport, reducedMotion: 'reduce', serviceWorkers: 'block' });
      const solicitudes: string[] = [];
      let fallarCanelo = true;
      let demorarVacio = true;
      let demorarRoble = false;
      const vacio = aplazar();
      const robleTardio = aplazar();
      try {
        await protegerRed(contexto, externas, async (route) => {
          const request = route.request();
          const ruta = new URL(request.url()).pathname;
          // Ninguna petición de API alcanza un servidor, incluso si preview usa un proxy local.
          if (ruta.includes('/api-geo-info/')) {
            await route.fulfill({ status: request.method() === 'POST' ? 201 : 200, json: { status: true, data: [] } });
            return;
          }
          const api = /\/api(\/.*)$/.exec(ruta)?.[1];
          if (!api) { await route.continue(); return; }
          const fichaId = /^\/arboles-filter-ficha\/([a-f\d]{24})$/i.exec(api)?.[1];
          if (fichaId) {
            assert.equal(request.method(), 'GET');
            solicitudes.push(fichaId);
            if (fichaId === CANELO && fallarCanelo) {
              await route.fulfill({ status: 503, json: { status: false } });
              return;
            }
            const tardia = fichaId === ROBLE && demorarRoble ? robleTardio : fichaId === COIGUE && demorarVacio ? vacio : null;
            try {
              if (tardia) await tardia.espera;
              await route.fulfill({ json: { status: true, data: fichaId === ROBLE ? ROBLES : fichaId === CANELO ? CANELOS : [] } });
            } catch (error) {
              if (!request.failure()) throw error;
            } finally { tardia?.finalizar(); }
            return;
          }
          if (api === '/fichas') {
            await route.fulfill({ json: { status: true, data: fichas } });
          } else if (api === '/arboles-habilitados') {
            await route.fulfill({ json: { status: true, data: globales } });
          } else if (['/ficha-informativa-habilitados', '/totems', '/viewpointcard'].includes(api)) {
            await route.fulfill({ json: { status: true, data: [] } });
          } else {
            await route.fulfill({ status: 404, json: { status: false } });
          }
        });
        await simularGpsYCamara(contexto);
        const page = await contexto.newPage();
        page.on('pageerror', (error) => errores.push(error.message));
        await page.goto(`${base}/especies`);
        await page.getByText('6 especies', { exact: true }).waitFor();
        await page.getByRole('link', { name: 'Ver Roble en el mapa', exact: true }).click();
        await page.waitForURL(`${base}/mapa?especie=${ROBLE}`);
        await esperarArboles(page, nombres, ['Roble', 'Roble']);
        assert.ok(solicitudes.includes(ROBLE), 'El pin de Especies debe solicitar todos los árboles de su ficha');
        await comprobarEncuadre(page, 'Roble', 2);
        assert.equal(await page.getByRole('button', { name: 'Ir a este árbol', exact: true }).isDisabled(), true, 'Localizar la especie no elige un ejemplar automáticamente');
        assert.equal(await page.evaluate(() => window.__gps.calls + window.__gps.oneshot), 0);

        await page.getByRole('button', { name: 'Quitar la especie elegida', exact: true }).click();
        await esperarArboles(page, nombres, nombresGlobales);
        assert.equal(new URL(page.url()).searchParams.has('especie'), false);

        await Promise.all([
          page.waitForRequest((request) => new URL(request.url()).pathname.endsWith(`/arboles-filter-ficha/${COIGUE}`)),
          seleccionar(page, 'Coigüe'),
        ]);
        assert.equal(await page.getByText(SIN_ARBOLES, { exact: true }).count(), 0, 'Una respuesta pendiente no debe anunciar un catálogo vacío');
        demorarVacio = false;
        vacio.liberar();
        await page.getByText(SIN_ARBOLES, { exact: true }).waitFor();
        await esperarArboles(page, nombres, []);
        assert.ok(solicitudes.includes(COIGUE));

        await seleccionar(page, 'Canelo');
        await page.getByRole('button', { name: 'Reintentar', exact: true }).waitFor();
        assert.equal(await page.getByText(SIN_ARBOLES, { exact: true }).count(), 0, 'Una falla no debe anunciar un catálogo vacío');
        const peticionesPrevias = solicitudes.filter((id) => id === CANELO).length;
        fallarCanelo = false;
        await page.getByRole('button', { name: 'Reintentar', exact: true }).click();
        await esperarArboles(page, nombres, ['Canelo']);
        assert.equal(await page.getByRole('button', { name: 'Ir a este árbol', exact: true }).isDisabled(), true, 'Incluso un único ejemplar requiere elegir su pin');
        assert.equal(solicitudes.filter((id) => id === CANELO).length, peticionesPrevias + 1);

        demorarRoble = true;
        await Promise.all([
          page.waitForRequest((request) => new URL(request.url()).pathname.endsWith(`/arboles-filter-ficha/${ROBLE}`)),
          seleccionar(page, 'Roble'),
        ]);
        await seleccionar(page, 'Coigüe');
        await page.getByText(SIN_ARBOLES, { exact: true }).waitFor();
        robleTardio.liberar();
        await robleTardio.terminada;
        await page.evaluate(() => new Promise<void>((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))));
        await esperarArboles(page, nombres, []);
        assert.equal(new URL(page.url()).searchParams.get('especie'), COIGUE, 'La respuesta tardía de Roble no debe sustituir Coigüe');
        assert.equal(await page.getByRole('searchbox', { name: 'Buscar especie', exact: true }).inputValue(), 'Coigüe');
        assert.equal(await page.evaluate(() => window.__gps.calls + window.__gps.oneshot), 0);
        resultados.push({ viewport: `${viewport.width}x${viewport.height}`, solicitudesFiltradas: solicitudes.length });
      } finally {
        vacio.liberar();
        robleTardio.liberar();
        await contexto.close();
      }
    }
    assert.deepEqual(errores, []);
    assert.deepEqual(externas, []);
    console.log(JSON.stringify({ suite: 'localizar-especie', status: 'PASS', flows: ['pin usa endpoint por ficha', 'árboles externos al catálogo global', 'todos los seleccionados sin otras especies', 'encuadre móvil y escritorio', 'limpiar restaura catálogo', 'búsqueda y vacío legítimo', 'error y reintento', 'respuesta tardía A→B ignorada', 'sin GPS implícito'], results: resultados, runtimeErrors: errores, externalRequests: externas }, null, 2));
  } finally {
    await navegador.close();
  }
}
