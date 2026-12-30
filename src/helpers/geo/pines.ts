export interface PuntoEnPantalla { id: string; x: number; y: number }

// Un pin mide 28 × 36 px y su punta cae en el árbol: dos se tapan si están a menos de esto.
const ANCHO_PIN = 26;
const ALTO_PIN = 32;

/**
 * Qué árboles se dibujan como pin sin taparse entre sí. Vienen en orden de importancia (el más
 * cercano primero): el que choca con uno ya puesto queda fuera y se dibuja como un punto.
 */
export function pinesSinTaparse(puntos: PuntoEnPantalla[]): Set<string> {
  const puestos: PuntoEnPantalla[] = [];
  for (const punto of puntos) {
    if (puestos.every(({ x, y }) => Math.abs(x - punto.x) >= ANCHO_PIN || Math.abs(y - punto.y) >= ALTO_PIN)) puestos.push(punto);
  }
  return new Set(puestos.map(({ id }) => id));
}
