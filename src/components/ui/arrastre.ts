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
