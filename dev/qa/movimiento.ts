import assert from 'node:assert/strict';
import type { BrowserContext, Page } from 'playwright';
import { abrirNavegador, base, protegerRed } from './config.ts';
import { simularGpsYCamara } from './mocks.ts';

interface RegistroAnimacion { origen: 'css' | 'waapi'; objetivo: string; ruta: string }
interface RegistroMovimiento {
  animaciones: RegistroAnimacion[];
  cancelaciones: number;
  maximoActivas: number;
  revelados: Record<string, number>;
  mapa: Element | null;
}
declare global {
  // eslint-disable-next-line no-unused-vars -- estado de observación exclusivo del navegador de prueba.
  interface Window { __movimiento: RegistroMovimiento }
}

async function observarMovimiento(contexto: BrowserContext): Promise<void> {
  await contexto.addInitScript(() => {
    window.__movimiento = { animaciones: [], cancelaciones: 0, maximoActivas: 0, revelados: {}, mapa: null };
    const registrar = (elemento: Element, origen: 'css' | 'waapi') => {
      const objetivo = elemento.getAttribute('data-animacion') || elemento.getAttribute('class') || elemento.tagName;
      window.__movimiento.animaciones.push({ origen, objetivo, ruta: location.pathname });
      window.__movimiento.maximoActivas = Math.max(window.__movimiento.maximoActivas, document.getAnimations().length);
    };
    const animar = Element.prototype.animate;
    Element.prototype.animate = function (keyframes, opciones) {
      const animacion = animar.call(this, keyframes, opciones);
      registrar(this, 'waapi');
      animacion.addEventListener('cancel', () => { window.__movimiento.cancelaciones += 1; }, { once: true });
      return animacion;
    };
    document.addEventListener('animationstart', (evento) => {
      if (evento.target instanceof Element) registrar(evento.target, 'css');
    }, true);
    document.addEventListener('animationcancel', () => { window.__movimiento.cancelaciones += 1; }, true);
    const identidades = new WeakMap<Element, string>();
    let siguiente = 0;
    new MutationObserver((cambios) => {
      for (const cambio of cambios) {
        if (cambio.type !== 'attributes' || cambio.attributeName !== 'data-revelar' || !(cambio.target instanceof Element)) continue;
        if (cambio.oldValue !== 'pendiente' || cambio.target.getAttribute('data-revelar') !== 'visible') continue;
        let id = identidades.get(cambio.target);
        if (!id) { id = String(++siguiente); identidades.set(cambio.target, id); }
        window.__movimiento.revelados[id] = (window.__movimiento.revelados[id] || 0) + 1;
      }
    }).observe(document, { subtree: true, attributes: true, attributeOldValue: true, attributeFilter: ['data-revelar'] });
  });
}

async function navegar(page: Page, ruta: string): Promise<void> {
  await page.evaluate((destino) => {
    history.pushState(null, '', destino);
    dispatchEvent(new PopStateEvent('popstate'));
    scrollTo({ top: 0, behavior: 'instant' });
  }, ruta);
  await page.waitForURL(`${base}${ruta}`);
}

async function esperarEntrada(page: Page): Promise<void> {
  await page.locator('[data-animacion="pagina"]').waitFor({ state: 'attached' });
  await page.waitForFunction(() => {
    const pagina = document.querySelector('[data-animacion="pagina"]');
    return pagina && pagina.getAnimations().every((animacion) => animacion.playState !== 'running' && !animacion.pending);
  });
}

async function comprobarVisible(page: Page): Promise<void> {
  await esperarEntrada(page);
  const estado = await page.locator('[data-animacion="pagina"]').evaluate((elemento) => {
    const estilo = getComputedStyle(elemento);
    return { opacidad: Number(estilo.opacity), visibilidad: estilo.visibility, desborde: document.documentElement.scrollWidth > innerWidth + 1 };
  });
  assert.equal(estado.opacidad, 1, 'El contenido no puede quedar transparente al terminar la entrada');
  assert.equal(estado.visibilidad, 'visible');
  assert.equal(estado.desborde, false, 'La entrada no debe ampliar el ancho de la página');
}

async function comprobarReducido(page: Page): Promise<void> {
  await page.waitForFunction(() => {
    const revelados = [...document.querySelectorAll('[data-revelar]')];
    const ocultos = revelados.some((elemento) => elemento.getAttribute('data-revelar') !== 'visible' || Number(getComputedStyle(elemento).opacity) !== 1);
    return revelados.length > 0 && !ocultos && document.getAnimations().every((animacion) => animacion.playState !== 'running' && !animacion.pending);
  });
  assert.equal(await page.evaluate(() => matchMedia('(prefers-reduced-motion: reduce)').matches), true);
  await comprobarVisible(page);
}

export async function ejecutarMovimiento(): Promise<void> {
  const navegador = await abrirNavegador();
  const externas: string[] = [];
  const errores: string[] = [];
  const comprobaciones: string[] = [];
  try {
    const contexto = await navegador.newContext({ viewport: { width: 375, height: 812 }, reducedMotion: 'no-preference', serviceWorkers: 'block' });
    await protegerRed(contexto, externas);
    await simularGpsYCamara(contexto);
    await observarMovimiento(contexto);
    const page = await contexto.newPage();
    page.on('pageerror', (error) => errores.push(error.message));
    await page.goto(base, { waitUntil: 'domcontentloaded' });
    await page.locator('.mov-hero-foto').waitFor({ state: 'attached' });
    await page.waitForFunction(() => {
      const registro = window.__movimiento;
      return registro.maximoActivas > 0 && registro.animaciones.some((animacion) => animacion.objetivo.includes('mov-hero-foto'))
        && registro.animaciones.some((animacion) => animacion.objetivo.includes('mov-hero-paso'));
    });
    comprobaciones.push('hero y fotografía animan con movimiento permitido');

    // Accionar un enlace mientras hay una entrada real en curso; no alteramos su duración.
    const clicEnEntrada = await page.evaluate(() => new Promise<boolean>((resolve) => {
      let intentos = 0;
      const accionar = () => {
        const enlace = document.querySelector<HTMLAnchorElement>('a[href="/mapa"]');
        if (enlace && document.getAnimations().some((animacion) => animacion.playState === 'running')) {
          enlace.click();
          resolve(true);
        } else if (++intentos < 120) requestAnimationFrame(accionar);
        else resolve(false);
      };
      accionar();
    }));
    assert.ok(clicEnEntrada, 'La entrada debe permitir accionar sus enlaces mientras anima');
    await page.waitForURL(`${base}/mapa`);
    await page.getByRole('button', { name: 'Cerca de mí', exact: true }).waitFor();
    await comprobarVisible(page);
    const mapa = await page.locator('.leaflet-container').boundingBox();
    assert.ok(mapa && Math.abs(mapa.x) <= 1 && Math.abs(mapa.y) <= 1 && Math.abs(mapa.width - 375) <= 1 && Math.abs(mapa.height - 812) <= 1, 'La transición no debe convertir el mapa fijo en un panel desplazado');
    comprobaciones.push('enlaces responden durante la entrada y mapa mantiene viewport fijo');

    await page.getByRole('button', { name: 'Mostrar mi ubicación', exact: true }).click();
    await page.waitForFunction(() => window.__gps.active === 1);
    const seguimiento = await page.evaluate(() => {
      window.__movimiento.mapa = document.querySelector('.leaflet-container');
      return { calls: window.__gps.calls, cleared: window.__gps.cleared, entradas: window.__movimiento.animaciones.filter((animacion) => animacion.objetivo === 'pagina').length };
    });
    await navegar(page, '/mapa?especie=6650a10000000000000000a1');
    await page.getByRole('heading', { name: 'Roble', exact: true }).waitFor();
    const consulta = await page.evaluate(() => ({ mismoMapa: window.__movimiento.mapa === document.querySelector('.leaflet-container'), calls: window.__gps.calls, cleared: window.__gps.cleared, active: window.__gps.active, entradas: window.__movimiento.animaciones.filter((animacion) => animacion.objetivo === 'pagina').length }));
    assert.deepEqual(consulta, { mismoMapa: true, ...seguimiento, active: 1 }, 'Cambiar la consulta no remonta el mapa, reinicia GPS ni repite la entrada');
    comprobaciones.push('consulta preserva instancia Leaflet y suscripción GPS');

    await navegar(page, '/');
    await page.getByRole('heading', { name: 'Portada de ejemplo: Jardín Botánico' }).waitFor();
    const pendiente = page.locator('[data-revelar="pendiente"]').last();
    await pendiente.waitFor({ state: 'attached' });
    await pendiente.evaluate((elemento) => elemento.scrollIntoView({ block: 'center', behavior: 'instant' }));
    await page.waitForFunction(() => Object.keys(window.__movimiento.revelados).length > 0);
    await page.waitForFunction(() => [...document.querySelectorAll('[data-revelar]')].filter((elemento) => { const caja = elemento.getBoundingClientRect(); return caja.bottom > 0 && caja.top < innerHeight; }).every((elemento) => elemento.getAttribute('data-revelar') === 'visible'));
    const primerPaso = await page.evaluate(() => ({ ...window.__movimiento.revelados }));
    await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
    await page.evaluate(() => scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' }));
    await page.evaluate(() => new Promise<void>((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))));
    const segundoPaso = await page.evaluate(() => window.__movimiento.revelados);
    for (const id of Object.keys(primerPaso)) assert.equal(segundoPaso[id], primerPaso[id], 'Una sección no debe volver a ocultarse/revelarse al repetir scroll');
    assert.ok(Object.values(segundoPaso).every((veces) => veces === 1));
    comprobaciones.push('secciones aparecen al entrar en viewport y se revelan una sola vez');

    const rutas = ['/', '/mapa', '/especies', '/qr', '/sugerencias', '/agendar-visita', '/inicio-de-sesion', '/registro', '/geo-blog/6650f20000000000000000a1'];
    for (const ruta of rutas) {
      if (new URL(page.url()).pathname === ruta) {
        await navegar(page, '/especies');
        // React Router 7 navega en una transición: si se vuelve antes de que la ruta diferida se
        // muestre, la navegación intermedia se descarta y no hay entrada que medir.
        await page.getByRole('searchbox', { name: 'Buscar por nombre común o científico' }).waitFor();
      }
      const anteriores = await page.evaluate(() => window.__movimiento.animaciones.filter((animacion) => animacion.objetivo === 'pagina').length);
      await navegar(page, ruta);
      if (ruta === '/mapa') await page.getByRole('button', { name: 'Cerca de mí', exact: true }).waitFor();
      else await page.getByRole('heading', { level: 1 }).first().waitFor();
      await page.waitForFunction((cantidad) => window.__movimiento.animaciones.filter((animacion) => animacion.objetivo === 'pagina').length > cantidad, anteriores);
      await comprobarVisible(page);
    }
    comprobaciones.push('nueve rutas entran y quedan visibles sin desborde');

    await navegar(page, '/especies');
    await page.getByText('6 especies', { exact: true }).waitFor();
    const abrirFicha = page.getByRole('button', { name: 'Ver ficha de Roble', exact: true });
    const panelesPrevios = await page.evaluate(() => window.__movimiento.animaciones.filter((animacion) => /mov-(panel|hoja)/.test(animacion.objetivo)).length);
    await abrirFicha.click();
    await page.getByRole('dialog', { name: 'Roble', exact: true }).waitFor();
    await page.waitForFunction((anteriores) => window.__movimiento.animaciones.filter((animacion) => /mov-(panel|hoja)/.test(animacion.objetivo)).length > anteriores, panelesPrevios);
    const hojaFicha = page.getByRole('dialog', { name: 'Roble', exact: true });
    await hojaFicha.evaluate(async (elemento) => { await Promise.all(elemento.getAnimations().map((animacion) => animacion.finished.catch(() => undefined))); });
    const claseHoja = await hojaFicha.getAttribute('class');
    assert.ok(claseHoja);
    const entradasHoja = await page.evaluate((clase) => window.__movimiento.animaciones.filter((animacion) => animacion.objetivo === clase).length, claseHoja);
    const reportar = page.getByRole('button', { name: 'Reportar un problema con esta ficha' });
    await reportar.click();
    await page.waitForFunction(() => document.querySelectorAll('[role="dialog"]').length === 2);
    await page.keyboard.press('Escape');
    await page.waitForFunction(() => document.querySelectorAll('[role="dialog"]').length === 1);
    assert.equal(await reportar.evaluate((elemento) => elemento === document.activeElement), true);
    // El cambio teclado → puntero no debe reiniciar la entrada de la ficha bajo el reporte.
    await reportar.click();
    await page.waitForFunction(() => document.querySelectorAll('[role="dialog"]').length === 2);
    await page.evaluate(() => new Promise<void>((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))));
    assert.equal(await page.evaluate((clase) => window.__movimiento.animaciones.filter((animacion) => animacion.objetivo === clase).length, claseHoja), entradasHoja, 'Reabrir con el puntero después de Escape no debe volver a animar la ficha');
    await page.keyboard.press('Escape');
    await page.waitForFunction(() => document.querySelectorAll('[role="dialog"]').length === 1);
    await page.keyboard.press('Escape');
    await page.waitForFunction(() => !document.querySelector('[role="dialog"]'));
    assert.equal(await abrirFicha.evaluate((elemento) => elemento === document.activeElement), true, 'Cerrar un panel animado debe devolver el foco');
    comprobaciones.push('panel conserva foco y permite reabrir reporte tras Escape sin reiniciar entrada');

    await page.getByRole('navigation').getByRole('link', { name: 'Inicio', exact: true }).focus();
    await page.keyboard.press('Tab');
    const foco = await page.evaluate(() => {
      const elemento = document.activeElement;
      if (!(elemento instanceof HTMLElement)) return false;
      const caja = elemento.getBoundingClientRect();
      const estilo = getComputedStyle(elemento);
      return elemento.matches(':focus-visible') && estilo.visibility === 'visible' && Number(estilo.opacity) > 0 && caja.width > 0 && caja.height > 0 && caja.top >= 0 && caja.bottom <= innerHeight;
    });
    assert.ok(foco, 'El foco por teclado debe seguir visible después de la transición');
    comprobaciones.push('foco de teclado visible tras navegación y animación');

    await page.goto(base, { waitUntil: 'domcontentloaded' });
    await page.locator('.mov-hero-foto').waitFor({ state: 'attached' });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await comprobarReducido(page);
    comprobaciones.push('cambiar a movimiento reducido cancela animaciones y muestra secciones');
    await contexto.close();

    const reducido = await navegador.newContext({ viewport: { width: 375, height: 812 }, reducedMotion: 'reduce', serviceWorkers: 'block' });
    await protegerRed(reducido, externas);
    await simularGpsYCamara(reducido);
    await observarMovimiento(reducido);
    const quieta = await reducido.newPage();
    quieta.on('pageerror', (error) => errores.push(error.message));
    await quieta.goto(base);
    await quieta.getByRole('heading', { name: 'Portada de ejemplo: Jardín Botánico' }).waitFor();
    await comprobarReducido(quieta);
    assert.equal(await quieta.evaluate(() => window.__movimiento.animaciones.length), 0, 'La preferencia inicial de movimiento reducido no debe iniciar entradas');
    await navegar(quieta, '/mapa');
    await quieta.getByRole('button', { name: 'Cerca de mí', exact: true }).waitFor();
    await comprobarVisible(quieta);
    assert.equal(await quieta.evaluate(() => window.__movimiento.animaciones.length), 0);
    comprobaciones.push('preferencia reducida inicial evita entradas y mantiene Home y Mapa accesibles');
    assert.deepEqual(errores, []);
    assert.deepEqual(externas, []);
    comprobaciones.push('sin errores de ejecución ni solicitudes externas');
    console.log(JSON.stringify({ suite: 'movimiento', status: 'PASS', viewport: '375x812', checks: comprobaciones, routes: rutas, runtimeErrors: errores, externalRequests: externas }, null, 2));
  } finally {
    await navegador.close();
  }
}
