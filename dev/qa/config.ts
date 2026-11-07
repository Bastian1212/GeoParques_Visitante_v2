import assert from 'node:assert/strict';
import { access, mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium, type BrowserContext, type Route } from 'playwright';

const HOSTS_LOCALES = new Set(['127.0.0.1', 'localhost', '[::1]']);

export function esUrlLocal(valor: string): boolean {
  try {
    const url = new URL(valor);
    return ['http:', 'https:'].includes(url.protocol) && HOSTS_LOCALES.has(url.hostname) && !url.username && !url.password;
  } catch { return false; }
}

const url = new URL(process.env.GEO_QA_URL || 'http://127.0.0.1:5005');
assert.ok(esUrlLocal(url.href) && url.pathname === '/' && !url.search && !url.hash, 'GEO_QA_URL debe ser un origen HTTP(S) de localhost, sin ruta, consulta ni credenciales.');
export const base = url.origin;
export const directorioCapturas = fileURLToPath(new URL('../../.qa-results/screens/', import.meta.url));
export const captura = (nombre: string): string => join(directorioCapturas, nombre);

export async function abrirNavegador() {
  await mkdir(directorioCapturas, { recursive: true });
  let executablePath = process.env.CHROME_PATH || undefined;
  if (executablePath) {
    await access(executablePath);
  } else if (process.platform === 'darwin') {
    const chromeMac = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
    try { await access(chromeMac); executablePath = chromeMac; } catch { /* Usa el Chromium instalado por Playwright. */ }
  }
  return chromium.launch({ executablePath, headless: true, args: ['--disable-background-networking', '--disable-component-update'] });
}

/** Instalar antes de navegar, también en el contexto que permite service workers. */
export async function protegerRed(contexto: BrowserContext, externas: string[], manejarLocal?: (ruta: Route) => Promise<void>): Promise<void> {
  await contexto.route('**/*', async (ruta) => {
    const direccion = ruta.request().url();
    if (!esUrlLocal(direccion)) {
      externas.push(new URL(direccion).host);
      await ruta.abort();
      return;
    }
    if (manejarLocal) await manejarLocal(ruta);
    else await ruta.continue();
  });
}

export function esRegistro(valor: unknown): valor is Record<string, unknown> {
  return valor !== null && typeof valor === 'object' && !Array.isArray(valor);
}
