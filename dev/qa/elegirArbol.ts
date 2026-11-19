import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import type { Page } from 'playwright';
import type { Tree, TreeCard } from '../../src/types.ts';
import { abrirNavegador, base, captura, esRegistro, protegerRed } from './config.ts';
import { simularGpsYCamara } from './mocks.ts';
import { ROBLE, ROBLES } from './localizarEspecie.ts';

interface ReporteCapturado { idArbol: string | null; coordenadas: number[] | null }

async function elegirPin(page: Page, lado: 'oeste' | 'este'): Promise<void> {
  await page.waitForFunction(() => document.querySelectorAll('.leaflet-marker-icon[title="Roble"]').length === 2);
  const indice = await page.locator('.leaflet-marker-icon[title="Roble"]').evaluateAll((elementos, lado) => {
    // Leaflet conserva el norte arriba: el ejemplar lejano del fixture está al oeste.
    const posiciones = elementos.map((elemento, indice) => ({ indice, x: elemento.getBoundingClientRect().x }));
    posiciones.sort((a, b) => a.x - b.x);
    return (lado === 'oeste' ? posiciones[0] : posiciones.at(-1))?.indice ?? -1;
  }, lado);
  assert.ok(indice >= 0);
  await page.locator('.leaflet-marker-icon[title="Roble"]').nth(indice).click();
  await page.getByRole('dialog', { name: 'Roble', exact: true }).waitFor();
}

async function metrosRestantes(page: Page): Promise<number> {
  const tarjeta = page.getByText('Faltan', { exact: true }).locator('..');
  const texto = await tarjeta.locator('p').nth(1).innerText();
  const numero = Number(texto.replace(/[^\d]/g, ''));
  assert.ok(Number.isFinite(numero) && texto.includes('m'), 'El guiado debe mostrar la distancia restante');
  return numero;
}

export async function ejecutarElegirArbol(): Promise<void> {
  const fichas: TreeCard[] = JSON.parse(await readFile(new URL('../mock-api/fixtures/fichas.json', import.meta.url), 'utf8'));
  const globales: Tree[] = JSON.parse(await readFile(new URL('../mock-api/fixtures/arboles.json', import.meta.url), 'utf8'));
  const navegador = await abrirNavegador();
  const externas: string[] = [];
  const errores: string[] = [];
  const comprobaciones: string[] = [];
  try {
    for (const viewport of [{ width: 375, height: 812 }, { width: 1440, height: 900 }]) {
      const contexto = await navegador.newContext({ viewport, reducedMotion: 'reduce', serviceWorkers: 'block' });
      const reportes: ReporteCapturado[] = [];
      try {
        await protegerRed(contexto, externas, async (route) => {
          const peticion = route.request();
          const ruta = new URL(peticion.url()).pathname;
          if (ruta.includes('/api-geo-info/')) {
            if (ruta.endsWith('/reporte-fallo-visitante') && peticion.method() === 'POST') {
              const cuerpo: unknown = peticion.postDataJSON();
              assert.ok(esRegistro(cuerpo) && esRegistro(cuerpo.hito));
              const hito = cuerpo.hito;
              assert.ok(hito._idArbol === null || typeof hito._idArbol === 'string');
              const coordenadas: unknown = esRegistro(hito.posicionHito) ? hito.posicionHito.coordinates : null;
              assert.ok(coordenadas === null || (Array.isArray(coordenadas) && coordenadas.every((valor) => typeof valor === 'number')));
              reportes.push({ idArbol: hito._idArbol, coordenadas });
            }
            await route.fulfill({ status: peticion.method() === 'POST' ? 201 : 200, json: { status: true, data: [] } });
            return;
          }
          const api = /\/api(\/.*)$/.exec(ruta)?.[1];
          if (!api) { await route.continue(); return; }
          if (api === '/fichas') await route.fulfill({ json: { status: true, data: fichas } });
          else if (api === '/arboles-habilitados') await route.fulfill({ json: { status: true, data: globales } });
          else if (api === `/arboles-filter-ficha/${ROBLE}`) await route.fulfill({ json: { status: true, data: ROBLES } });
          else if (api === `/fichas/${ROBLE}`) await route.fulfill({ json: { status: true, data: fichas.find((ficha) => ficha._id === ROBLE) } });
          else if (['/ficha-informativa-habilitados', '/totems', '/viewpointcard'].includes(api)) await route.fulfill({ json: { status: true, data: [] } });
          else await route.fulfill({ status: 404, json: { status: false } });
        });
        await simularGpsYCamara(contexto);
        const page = await contexto.newPage();
        page.on('pageerror', (error) => errores.push(error.message));
        await page.goto(`${base}/mapa?especie=${ROBLE}&guiar=1`);
        await page.getByRole('heading', { name: 'Roble', exact: true }).waitFor();
        const ir = page.getByRole('button', { name: 'Ir a este árbol', exact: true });
        await page.waitForFunction(() => document.querySelectorAll('.leaflet-marker-icon[title="Roble"]').length === 2);
        assert.equal(await ir.isDisabled(), true);
        assert.equal(await page.getByText('Faltan', { exact: true }).count(), 0);
        await page.getByRole('navigation').waitFor();
        assert.equal(await page.evaluate(() => window.__gps.calls + window.__gps.oneshot), 0, 'guiar=1 sin árbol no concede permiso ni elige destino');

        await elegirPin(page, 'oeste');
        await page.getByRole('button', { name: 'Reportar un problema con esta ficha' }).click();
        const reporte = page.getByRole('dialog').last();
        await reporte.getByRole('checkbox').first().check();
        await reporte.getByRole('button', { name: 'Enviar', exact: true }).click();
        await page.getByText(/Reporte enviado/).waitFor();
        assert.deepEqual(reportes[0], { idArbol: ROBLES[1]._id, coordenadas: ROBLES[1].geometry.coordinates }, 'El pin físico debe conservar el ejemplar y sus coordenadas al reportar');
        assert.equal(await page.evaluate(() => window.__gps.calls + window.__gps.oneshot), 0);

        // GPS sobre el primer árbol: aun así el visitante pidió explícitamente el segundo.
        await page.evaluate(({ lng, lat }) => { window.__gps.point = { latitude: lat, longitude: lng, accuracy: 5 }; }, { lng: ROBLES[0].geometry.coordinates[0], lat: ROBLES[0].geometry.coordinates[1] });
        await page.getByRole('dialog', { name: 'Roble', exact: true }).getByRole('button', { name: 'Ir a este árbol', exact: true }).click();
        await page.getByText('Faltan', { exact: true }).waitFor();
        await page.getByText(/Reporte enviado/).click();
        const elegida = new URL(page.url());
        assert.equal(elegida.searchParams.get('especie'), ROBLE);
        assert.equal(elegida.searchParams.get('arbol'), ROBLES[1]._id);
        assert.equal(elegida.searchParams.get('guiar'), '1');
        assert.ok(await metrosRestantes(page) > 500, 'El destino debe ser el segundo árbol lejano, no el primero bajo el GPS');
        assert.equal(await page.locator('.leaflet-marker-icon[title="Roble"]').count(), 1);
        assert.equal(await page.getByText(/Llegaste\. Roble/).count(), 0);
        const seguimiento = await page.evaluate(() => ({ calls: window.__gps.calls, active: window.__gps.active, oneshot: window.__gps.oneshot }));
        assert.deepEqual(seguimiento, { calls: 1, active: 1, oneshot: 0 });
        await page.evaluate(() => window.__emitGPS(-39.8041, -73.2503));
        await page.evaluate(() => new Promise<void>((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))));
        assert.equal(new URL(page.url()).searchParams.get('arbol'), ROBLES[1]._id);
        assert.ok(await metrosRestantes(page) > 500, 'Una nueva lectura no debe sustituir el ejemplar elegido');
        assert.equal(await page.evaluate(() => window.__gps.calls), 1);

        await page.getByRole('button', { name: 'Terminar', exact: true }).click();
        await page.getByRole('navigation').waitFor();
        assert.equal(await page.evaluate(() => window.__gps.active), 0);
        assert.notEqual(new URL(page.url()).searchParams.get('guiar'), '1');
        await elegirPin(page, 'este');
        await page.getByRole('dialog', { name: 'Roble', exact: true }).getByRole('button', { name: 'Ir a este árbol', exact: true }).click();
        await page.getByText('Faltan', { exact: true }).waitFor();
        assert.equal(new URL(page.url()).searchParams.get('arbol'), ROBLES[0]._id, 'Terminar debe permitir elegir otro ejemplar');
        assert.equal(await page.evaluate(() => window.__gps.active), 1);
        await page.getByRole('button', { name: 'Terminar', exact: true }).click();
        await page.waitForFunction(() => window.__gps.active === 0);
        comprobaciones.push(`${viewport.width}x${viewport.height}: elección física, reporte correcto, segundo árbol fijo, GPS sin retarget y nueva elección`);
      } catch (error) {
        for (const pagina of contexto.pages()) await pagina.screenshot({ path: captura(`elegir-arbol-error-${viewport.width}.png`) });
        throw error;
      } finally {
        await contexto.close();
      }
    }
    assert.deepEqual(errores, []);
    assert.deepEqual(externas, []);
    console.log(JSON.stringify({ suite: 'elegir-arbol', status: 'PASS', flows: ['especie sin árbol no inicia guiado', 'pin abre ficha y conserva reporte del ejemplar', 'segundo árbol lejano elegido explícitamente', 'URL contiene id físico', 'GPS sobre otro árbol no retargetea', 'una sola suscripción GPS', 'terminar permite otro destino'], checks: comprobaciones, runtimeErrors: errores, externalRequests: externas }, null, 2));
  } finally {
    await navegador.close();
  }
}
