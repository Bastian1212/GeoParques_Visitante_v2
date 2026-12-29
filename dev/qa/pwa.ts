import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { abrirNavegador, base, captura, esRegistro, protegerRed } from './config.ts';

/** Espera el próximo POST de ingreso y comprueba que vaya como visitante anónimo. */
async function ingresoAnonimo(pagina: Page, accion: () => Promise<unknown>): Promise<void> {
  const respuesta = pagina.waitForResponse((response) => new URL(response.url()).pathname === '/api-geo-info/seguimiento-ingreso' && response.request().method() === 'POST');
  await accion();
  const cuerpo: unknown = (await respuesta).request().postDataJSON();
  assert.ok(esRegistro(cuerpo));
  assert.equal(cuerpo.idUsuario, 'Anonimo');
}

export async function ejecutarPwa(): Promise<void> {
  const browser = await abrirNavegador();
  try {
    const ctx = await browser.newContext({ viewport: { width: 375, height: 812 }, serviceWorkers: 'block' });
    const externas: string[] = [];
    const solicitudesEncuesta: string[] = [];
    await protegerRed(ctx, externas, async (route) => {
      const ruta = new URL(route.request().url()).pathname;
      if (ruta.includes('encuesta')) solicitudesEncuesta.push(ruta);
      await route.continue();
    });
    const page = await ctx.newPage();
    await ingresoAnonimo(page, () => page.goto(base));
    await page.getByRole('heading', { name: 'Jardín Botánico UACh' }).waitFor();
    // La encuesta de visita se retiró: la postal solo lleva a Sugerencias y no hay diálogo ni
    // solicitudes a los endpoints de la encuesta.
    const postal = page.locator('section[aria-labelledby="sugerencia-inicio"]');
    await postal.getByRole('heading', { name: '¿Cómo estuvo tu visita?' }).scrollIntoViewIfNeeded();
    assert.equal(await postal.getByRole('link', { name: 'Escribir una sugerencia' }).getAttribute('href'), '/sugerencias');
    assert.equal(await page.getByRole('button', { name: 'Encuesta de visita' }).count(), 0);
    assert.equal(await page.locator('#my_modal_4').count(), 0);
    // Sin encuesta no hay consentimiento: el ingreso sigue anónimo al recargar y no se guarda userId.
    await ingresoAnonimo(page, () => page.reload());
    assert.equal((await ctx.cookies(base)).some((cookie) => cookie.name === 'userId'), false);
    assert.deepEqual(solicitudesEncuesta, []);
    await page.setViewportSize({ width: 1440, height: 900 });
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    await page.screenshot({ path: captura('escritorio.png') });
    await ctx.close();

    const offline = await browser.newContext({ viewport: { width: 375, height: 812 } });
    // También se aplica antes de navegar en el contexto que instala el service worker.
    await protegerRed(offline, externas);
    const p = await offline.newPage();
    await p.goto(base);
    await p.getByRole('heading', { name: 'Jardín Botánico UACh' }).waitFor();
    await p.evaluate(() => navigator.serviceWorker.ready.then(() => undefined));
    await p.waitForFunction(() => Boolean(navigator.serviceWorker.controller));
    const cachesInfo = await p.evaluate(async () => {
      const names = await caches.keys();
      const keys = (await Promise.all(names.map(async (name) => (await (await caches.open(name)).keys()).map((request) => new URL(request.url).pathname)))).flat();
      return { entries: keys.length, qr: keys.some((key) => /PaginaQR.*\.js$/.test(key)), map: keys.some((key) => /PaginaMapa.*\.js$/.test(key)), font: keys.some((key) => key.endsWith('.woff2')) };
    });
    assert.ok(cachesInfo.qr && cachesInfo.map && cachesInfo.font);
    await offline.setOffline(true);
    await p.reload();
    await p.getByRole('navigation').waitFor();
    // El título de la portada es fijo: también se ve sin conexión.
    await p.getByRole('heading', { name: 'Jardín Botánico UACh' }).waitFor();
    assert.ok(await p.locator('img').first().evaluate((img) => img instanceof HTMLImageElement && img.complete && img.naturalWidth > 0));
    await p.getByRole('navigation').getByRole('link', { name: 'Especies', exact: true }).click();
    // React Router 7 navega dentro de startTransition: el Inicio (que también tiene una sección
    // "Especies del jardín") sigue visible hasta que carga la ruta diferida. Se espera un control
    // exclusivo de la pantalla de especies antes de comprobar su estado de error.
    await p.getByRole('searchbox', { name: 'Buscar por nombre común o científico' }).waitFor();
    await p.getByRole('heading', { name: 'Especies del jardín' }).waitFor();
    await p.getByRole('button', { name: 'Reintentar', exact: true }).waitFor();
    assert.equal(await p.getByText('0 especies', { exact: true }).count(), 0);
    assert.deepEqual(externas, []);
    console.log(JSON.stringify({ suite: 'pwa', status: 'PASS', build: 'production-local', flows: ['sin encuesta ni diálogo', 'postal enlaza a Sugerencias', 'ingreso anónimo sin userId al recargar', 'desktop1440 sin desborde', 'SW controla documento', 'precache mapa/QR/fuentes', 'inicio y foto offline', 'ruta diferida offline', 'error API offline sin vacío engañoso'], cache: cachesInfo }, null, 2));
  } finally {
    await browser.close();
  }
}
