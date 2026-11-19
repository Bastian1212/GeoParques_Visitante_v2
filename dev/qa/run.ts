import { ejecutarSmoke } from './smoke.ts';
import { ejecutarRegresiones } from './regresiones.ts';
import { ejecutarPwa } from './pwa.ts';
import { ejecutarMovimiento } from './movimiento.ts';
import { ejecutarLocalizarEspecie } from './localizarEspecie.ts';
import { ejecutarElegirArbol } from './elegirArbol.ts';

try {
  await ejecutarSmoke();
  await ejecutarRegresiones();
  await ejecutarPwa();
  await ejecutarMovimiento();
  await ejecutarLocalizarEspecie();
  await ejecutarElegirArbol();
} catch (error: unknown) {
  console.error(error instanceof Error ? error.stack || error.message : String(error));
  process.exitCode = 1;
}
