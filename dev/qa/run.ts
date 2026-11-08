import { ejecutarSmoke } from './smoke.ts';
import { ejecutarRegresiones } from './regresiones.ts';
import { ejecutarPwa } from './pwa.ts';
import { ejecutarMovimiento } from './movimiento.ts';

try {
  await ejecutarSmoke();
  await ejecutarRegresiones();
  await ejecutarPwa();
  await ejecutarMovimiento();
} catch (error: unknown) {
  console.error(error instanceof Error ? error.stack || error.message : String(error));
  process.exitCode = 1;
}
