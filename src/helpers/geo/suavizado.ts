import type { GPSPosition } from '../../types.ts';
interface FilterConfig { precisionMaximaM: number; ventanaSuavizadoMs: number; maxMuestras: number; velocidadMaximaMs: number; vidaMediaMs?: number; rechazosParaAceptar?: number }
import { distanciaMetros, esCoordenadaValida } from './distancia.ts';

/**
 * Filtro de lecturas GPS pensado para caminar dentro del parque.
 *
 * - Ignora lecturas con un error mayor a `precisionMaximaM`.
 * - Ignora saltos imposibles a pie: más rápidos que `velocidadMaximaMs` y fuera del margen
 *   de error de ambas lecturas. Si el salto se repite `rechazosParaAceptar` veces seguidas,
 *   el visitante sí se movió y se acepta la nueva posición.
 * - Promedia las últimas lecturas ponderando por precisión (1 / error²) y por antigüedad,
 *   para que la posición no tiemble pero tampoco quede atrás mientras se camina.
 *
 * `agregar` devuelve { estado, posicion }, con estado:
 * 'ok' | 'precision-baja' | 'salto' | 'repetida' | 'invalida'.
 * En todos los casos `posicion` es la última posición confiable (o null).
 */
export function crearFiltroPosicion({
  precisionMaximaM,
  ventanaSuavizadoMs,
  maxMuestras,
  velocidadMaximaMs,
  vidaMediaMs = 5000,
  rechazosParaAceptar = 3,
}: FilterConfig) {
  let muestras: GPSPosition[] = [];
  let ultima: GPSPosition | null = null;
  let rechazosSeguidos = 0;

  function reiniciar() {
    muestras = [];
    ultima = null;
    rechazosSeguidos = 0;
  }

  function promediar(tiempoActual: number) {
    let pesoTotal = 0;
    let lat = 0;
    let lng = 0;
    for (const muestra of muestras) {
      const antiguedad = tiempoActual - muestra.tiempo;
      const peso = (1 / (muestra.precision * muestra.precision)) * 0.5 ** (antiguedad / vidaMediaMs);
      pesoTotal += peso;
      lat += muestra.lat * peso;
      lng += muestra.lng * peso;
    }
    return { lat: lat / pesoTotal, lng: lng / pesoTotal };
  }

  function esSaltoImposible(lectura: GPSPosition, segundos: number) {
    if (!ultima) return false;
    // Después de una pausa larga (por ejemplo, sin señal bajo los árboles) se acepta cualquier posición.
    if (segundos * 1000 > ventanaSuavizadoMs) return false;
    const metros = distanciaMetros(ultima, lectura);
    const fueraDelMargen = metros > lectura.precision + ultima.precision;
    return fueraDelMargen && metros / segundos > velocidadMaximaMs;
  }

  function agregar(entrada: unknown) {
    const lectura = (entrada && typeof entrada === 'object' ? entrada : {}) as Partial<GPSPosition>;
    const { lat, lng, precision, tiempo } = lectura;
    if (typeof lat !== 'number' || typeof lng !== 'number' || typeof precision !== 'number' || typeof tiempo !== 'number' || !esCoordenadaValida(lat, lng) || !(precision > 0) || !Number.isFinite(tiempo)) {
      return { estado: 'invalida', posicion: ultima };
    }
    if (precision > precisionMaximaM) {
      return { estado: 'precision-baja', posicion: ultima };
    }

    if (ultima) {
      const segundos = (tiempo - ultima.tiempo) / 1000;
      if (segundos <= 0) return { estado: 'repetida', posicion: ultima };
      if (esSaltoImposible({ lat, lng, precision, tiempo }, segundos)) {
        rechazosSeguidos += 1;
        if (rechazosSeguidos < rechazosParaAceptar) return { estado: 'salto', posicion: ultima };
        reiniciar();
      }
    }

    rechazosSeguidos = 0;
    muestras = muestras.filter((muestra) => tiempo - muestra.tiempo <= ventanaSuavizadoMs);
    muestras.push({ lat, lng, precision, tiempo });
    if (muestras.length > maxMuestras) muestras = muestras.slice(-maxMuestras);

    ultima = { ...promediar(tiempo), precision, tiempo };
    return { estado: 'ok', posicion: ultima };
  }

  return { agregar, reiniciar };
}
