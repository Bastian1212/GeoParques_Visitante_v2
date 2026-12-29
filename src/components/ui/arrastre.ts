// Cuándo un arrastre hacia abajo cierra la hoja. Aparte del hook para poder probarlo.

const FRACCION = 0.3;
const MAXIMO_PX = 140;
const MINIMO_PX = 16;
const VELOCIDAD_PX_MS = 0.5;

/**
 * Cierra si se bajó buena parte de la hoja o si se soltó con un gesto rápido.
 * @param bajadoPx Cuánto se bajó al soltar.
 * @param altoPx Alto de la hoja.
 * @param velocidad Velocidad al soltar, en px/ms (positiva hacia abajo).
 */
export function debeCerrar(bajadoPx: number, altoPx: number, velocidad: number): boolean {
  if (bajadoPx < MINIMO_PX || velocidad < -VELOCIDAD_PX_MS) return false;
  return velocidad > VELOCIDAD_PX_MS || bajadoPx > Math.min(MAXIMO_PX, altoPx * FRACCION);
}

/**
 * Si una hoja de dos alturas termina arriba al soltarla: manda el gesto rápido y, sin él, basta con
 * haberla movido un tercio del camino.
 * @param y Dónde quedó: 0 es arriba y `recorridoPx`, asomada.
 */
export function quedaArriba(y: number, recorridoPx: number, velocidad: number, estabaArriba: boolean): boolean {
  if (Math.abs(velocidad) > VELOCIDAD_PX_MS) return velocidad < 0;
  return y < recorridoPx * (estabaArriba ? FRACCION : 1 - FRACCION);
}
