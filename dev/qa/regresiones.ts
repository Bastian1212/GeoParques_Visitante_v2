import assert from 'node:assert/strict';
import { abrirNavegador, base, esRegistro, protegerRed } from './config.ts';
import { rechazarGpsImplicito } from './mocks.ts';

interface ReporteEnviado { hito: { _idArbol: string | null; posicionHito: { coordinates: number[] } | null } }
function leerReporte(body: unknown): ReporteEnviado {
  assert.ok(esRegistro(body) && esRegistro(body.hito), 'El POST debe contener un hito');
  const hito = body.hito;
  assert.ok(hito._idArbol === null || typeof hito._idArbol === 'string');
  if (hito.posicionHito === null) return { hito: { _idArbol: hito._idArbol, posicionHito: null } };
  assert.ok(esRegistro(hito.posicionHito) && Array.isArray(hito.posicionHito.coordinates));
  const coordinates: unknown[] = hito.posicionHito.coordinates;
  assert.ok(coordinates.every((coordinate): coordinate is number => typeof coordinate === 'number'));
  return { hito: { _idArbol: hito._idArbol, posicionHito: { coordinates } } };
}

export async function ejecutarRegresiones(): Promise<void> {
  const browser = await abrirNavegador();
  const pendiente: { liberar?: () => void } = {};
  try {
    const ctx = await browser.newContext({ viewport: { width: 375, height: 812 }, serviceWorkers: 'block' });
    let failFichas = true;
    let failReport = true;
    let reportCount = 0;
    let slowReport = false;
    const bodies: ReporteEnviado[] = [];
    const errors: string[] = [];
    const external: string[] = [];
    await protegerRed(ctx, external, async (route) => {
      const req = route.request();
      const url = new URL(req.url());
      if (url.pathname === '/api/fichas' && failFichas) {
        await route.fulfill({ status: 503, json: { status: false } });
        return;
      }
      if (url.pathname === '/api-geo-info/reporte-fallo-visitante' && req.method() === 'POST') {
        reportCount += 1;
        const body: unknown = req.postDataJSON();
        bodies.push(leerReporte(body));
        if (slowReport) await new Promise<void>((resolve) => { pendiente.liberar = resolve; });
        await route.fulfill({ status: failReport ? 503 : 201, json: { status: !failReport } });
        return;
      }
      await route.continue();
    });
    await rechazarGpsImplicito(ctx);
    const page = await ctx.newPage();
    page.on('pageerror', (error) => errors.push(error.message));
    await page.goto(`${base}/especies`);
    await page.getByRole('button', { name: 'Reintentar', exact: true }).waitFor();
    assert.equal(await page.getByText('0 especies', { exact: true }).count(), 0);
    assert.equal(await page.getByText(/No encontramos especies con/).count(), 0);
    failFichas = false;
    await page.getByRole('button', { name: 'Reintentar', exact: true }).click();
    await page.getByText('6 especies', { exact: true }).waitFor();
    await page.getByRole('button', { name: 'Ver ficha de Roble', exact: true }).click();
    await page.getByRole('button', { name: 'Reportar un problema con esta ficha' }).click();
    let report = page.getByRole('dialog').last();
    await report.getByRole('checkbox').last().check();
    await report.getByRole('textbox').fill('Mensaje de prueba local');
    await report.getByRole('button', { name: 'Enviar', exact: true }).evaluate((button) => {
      if (!(button instanceof HTMLButtonElement)) throw new Error('El control Enviar debe ser un botón');
      button.click(); button.click();
    });
    await page.getByText(/No pudimos enviar el reporte/).waitFor();
    assert.equal(reportCount, 1);
    assert.equal(await report.getByRole('textbox').inputValue(), 'Mensaje de prueba local');
    assert.equal(bodies[0].hito._idArbol, null);
    failReport = false;
    await report.getByRole('button', { name: 'Enviar', exact: true }).click();
    await page.getByText(/Reporte enviado/).waitFor();
    assert.equal(reportCount, 2);
    await page.getByRole('button', { name: 'Cerrar ficha', exact: true }).click();
    await page.getByRole('navigation').getByRole('link', { name: 'Mapa', exact: true }).click();
    await page.locator('.leaflet-marker-icon[title="Roble"]').first().click({ force: true });
    await page.getByRole('dialog', { name: 'Roble', exact: true }).waitFor();
    await page.getByRole('button', { name: 'Reportar un problema con esta ficha' }).click();
    await page.keyboard.press('Escape');
    assert.equal(await page.getByRole('dialog').count(), 1);
    await page.getByRole('button', { name: 'Reportar un problema con esta ficha' }).click();
    report = page.getByRole('dialog').last();
    await report.getByRole('checkbox').first().check();
    await report.getByRole('button', { name: 'Enviar', exact: true }).click();
    await page.getByText(/Reporte enviado/).waitFor();
    const reporteArbol = bodies.at(-1);
    assert.ok(reporteArbol?.hito._idArbol);
    assert.equal(reporteArbol.hito.posicionHito?.coordinates.length, 2);
    // Mantener un POST pendiente al cambiar de ruta debe conservar el bloqueo en el provider.
    await page.getByRole('button', { name: 'Reportar un problema con esta ficha' }).click();
    report = page.getByRole('dialog').last();
    await report.getByRole('checkbox').last().check();
    await report.getByRole('textbox').fill('Reporte A');
    slowReport = true;
    await report.getByRole('button', { name: 'Enviar', exact: true }).click();
    await page.waitForFunction(() => document.querySelector('fieldset:disabled'));
    await page.keyboard.press('Tab');
    assert.equal(await page.evaluate(() => document.activeElement?.closest('[role="dialog"]') === Array.from(document.querySelectorAll('[role="dialog"]')).at(-1)), true);
    await page.evaluate(() => { history.pushState(null, '', '/especies'); dispatchEvent(new PopStateEvent('popstate')); });
    report = page.locator('[role="dialog"]').filter({ has: page.locator('textarea') });
    assert.equal(await report.getByRole('button', { name: 'Enviar', exact: true }).isDisabled(), true);
    const before = reportCount;
    await report.locator('form').dispatchEvent('submit');
    assert.equal(reportCount, before);
    assert.ok(pendiente.liberar);
    pendiente.liberar();
    pendiente.liberar = undefined;
    await page.waitForFunction(() => !document.querySelector('fieldset:disabled'));
    await page.getByRole('button', { name: 'Ver ficha de Canelo', exact: true }).click();
    await page.getByRole('button', { name: 'Reportar un problema con esta ficha' }).click();
    report = page.locator('[role="dialog"]').filter({ has: page.locator('textarea') });
    assert.equal(await report.getByRole('textbox').inputValue(), '');
    await report.getByRole('textbox').fill('Reporte B conservado');
    assert.equal(await report.getByRole('textbox').inputValue(), 'Reporte B conservado');
    assert.deepEqual(errors, []);
    assert.deepEqual(external, []);
    console.log(JSON.stringify({ suite: 'regresiones', status: 'PASS', flows: ['API error/retry', 'vacío honesto', 'reporte sin árbol', 'doble submit bloqueado', 'error conserva texto', 'reintento envío', 'cancelar conserva árbol', 'foco con fieldset disabled', 'provider lock entre rutas', 'nuevo reporte tras resolver el anterior'], reportCount, runtimeErrors: errors, externalRequests: external }, null, 2));
  } finally {
    pendiente.liberar?.();
    await browser.close();
  }
}
