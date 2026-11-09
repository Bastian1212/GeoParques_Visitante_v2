import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { abrirNavegador, base, captura, esRegistro, protegerRed } from './config.ts';

/**
 * El bloque de sugerencias entra con movimiento al hacer scroll. Mientras está pendiente es
 * invisible y queda 28 px más abajo, así que tocarlo antes de que aparezca hace que el clic caiga
 * bajo el botón. Se toca recién cuando apareció y se quedó quieto, como lo haría una persona.
 */
async function tocarEncuesta(pagina: Page): Promise<void> {
  const boton = pagina.getByRole('button', { name: 'Encuesta de visita', exact: true });
  await boton.scrollIntoViewIfNeeded();
  await pagina.waitForFunction(() => {
    const bloque = document.querySelector('[aria-labelledby="sugerencia-inicio"]');
    return bloque?.getAttribute('data-revelar') === 'visible'
      && bloque.getAnimations({ subtree: true }).every((animacion) => animacion.playState !== 'running' && !animacion.pending);
  });
  await boton.click();
}

interface EncuestaEnviada { idUsuario: string; validador: { aceptoCookies: boolean } }
function leerEncuesta(body: unknown): EncuestaEnviada {
  assert.ok(esRegistro(body) && typeof body.idUsuario === 'string' && esRegistro(body.validador));
  assert.equal(typeof body.validador.aceptoCookies, 'boolean');
  return { idUsuario: body.idUsuario, validador: { aceptoCookies: body.validador.aceptoCookies === true } };
}

export async function ejecutarPwa(): Promise<void> {
  const browser = await abrirNavegador();
  try {
    const ctx = await browser.newContext({ viewport: { width: 375, height: 812 }, serviceWorkers: 'block' });
    const registrado: { encuesta?: EncuestaEnviada } = {};
    const externas: string[] = [];
    await protegerRed(ctx, externas, async (route) => {
      if (new URL(route.request().url()).pathname === '/api-geo-info/encuesta-inicial') {
        const body: unknown = route.request().postDataJSON();
        registrado.encuesta = leerEncuesta(body);
      }
      await route.continue();
    });
    const page = await ctx.newPage();
    await page.goto(base);
    await page.getByRole('heading', { name: 'Portada de ejemplo: Jardín Botánico' }).waitFor();
    await tocarEncuesta(page);
    const survey = page.locator('#my_modal_4');
    await survey.waitFor({ state: 'visible' });
    assert.equal(await survey.getAttribute('aria-labelledby'), 'titulo-encuesta');
    await survey.getByRole('button', { name: 'Cancelar', exact: true }).click();
    assert.equal(await survey.isVisible(), false);
    await page.getByRole('button', { name: 'Encuesta de visita', exact: true }).click();
    await survey.getByRole('combobox').nth(1).selectOption('18-25');
    await survey.getByRole('combobox').nth(2).selectOption('Prefiero no decirlo');
    await survey.getByRole('checkbox', { name: 'Ninguna', exact: true }).check();
    await survey.getByRole('checkbox', { name: 'Acepto el uso de cookies para mejorar mi experiencia en el sitio.' }).check();
    await survey.getByRole('button', { name: 'Aceptar', exact: true }).click();
    await page.waitForFunction(() => !document.querySelector<HTMLDialogElement>('#my_modal_4')?.open);
    assert.ok(registrado.encuesta && registrado.encuesta.idUsuario !== 'Anonimo');
    assert.match(registrado.encuesta.idUsuario, /^[0-9a-f-]{36}$/);
    assert.equal(registrado.encuesta.validador.aceptoCookies, true);
    await page.setViewportSize({ width: 1440, height: 900 });
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    await page.screenshot({ path: captura('escritorio.png') });
    await ctx.close();

    const anonimo = await browser.newContext({ viewport: { width: 375, height: 812 }, serviceWorkers: 'block' });
    await protegerRed(anonimo, externas);
    const visitaAnonima = await anonimo.newPage();
    await visitaAnonima.goto(base);
    await visitaAnonima.getByRole('heading', { name: 'Portada de ejemplo: Jardín Botánico' }).waitFor();
    await tocarEncuesta(visitaAnonima);
    const encuestaAnonima = visitaAnonima.locator('#my_modal_4');
    await encuestaAnonima.waitFor({ state: 'visible' });
    assert.equal(await encuestaAnonima.getByRole('checkbox', { name: 'Acepto el uso de cookies para mejorar mi experiencia en el sitio.' }).isChecked(), false);
    await encuestaAnonima.getByRole('button', { name: 'Aceptar', exact: true }).click();
    await visitaAnonima.waitForFunction(() => !document.querySelector<HTMLDialogElement>('#my_modal_4')?.open);
    assert.equal((await anonimo.cookies(base)).find((cookie) => cookie.name === 'userId')?.value, 'Anonimo');
    const ingresoTrasRecargar = visitaAnonima.waitForResponse((response) => new URL(response.url()).pathname === '/api-geo-info/seguimiento-ingreso' && response.request().method() === 'POST');
    await visitaAnonima.reload();
    const ingreso = await ingresoTrasRecargar;
    const cuerpoIngreso: unknown = ingreso.request().postDataJSON();
    assert.ok(esRegistro(cuerpoIngreso));
    assert.equal(cuerpoIngreso.idUsuario, 'Anonimo');
    assert.equal((await anonimo.cookies(base)).find((cookie) => cookie.name === 'userId')?.value, 'Anonimo');
    await anonimo.close();

    const offline = await browser.newContext({ viewport: { width: 375, height: 812 } });
    // También se aplica antes de navegar en el contexto que instala el service worker.
    await protegerRed(offline, externas);
    const p = await offline.newPage();
    await p.goto(base);
    await p.getByRole('heading', { name: 'Portada de ejemplo: Jardín Botánico' }).waitFor();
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
    await p.getByRole('heading', { name: 'Inicio', exact: true }).waitFor();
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
    console.log(JSON.stringify({ suite: 'pwa', status: 'PASS', build: 'production-local', flows: ['encuesta cancelar/reabrir', 'consentimiento explícito primer UUID', 'rechazo cookies conserva Anonimo al recargar', 'desktop1440 sin desborde', 'SW controla documento', 'precache mapa/QR/fuentes', 'inicio y foto offline', 'ruta diferida offline', 'error API offline sin vacío engañoso'], cache: cachesInfo }, null, 2));
  } finally {
    await browser.close();
  }
}
