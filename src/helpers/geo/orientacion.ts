import type { Position } from '../../types.ts';
import { aRadianes } from './distancia.ts';

// Ayudas para que el visitante sepa hacia dónde caminar en "Ir a este árbol".
// Todo se calcula en el teléfono: la orientación nunca se envía ni se guarda.

export type Tendencia = 'inicio' | 'acercando' | 'alejando';
export interface EstadoTendencia { tendencia: Tendencia; ancla: number }

/**
 * Indica si el visitante se acerca o se aleja del árbol.
 *
 * `ancla` es la distancia de referencia. La tendencia cambia solo cuando la distancia se
 * mueve `umbralM` o más desde el ancla; mientras sigue en el mismo sentido, el ancla la
 * acompaña. Así, para pasar de "acercando" a "alejando" hay que retroceder `umbralM` desde
 * el punto más cercano alcanzado, y el temblor normal del GPS no hace parpadear el aviso.
 */
export function actualizarTendencia(previo: EstadoTendencia | null, distancia: number, umbralM: number): EstadoTendencia {
  if (!Number.isFinite(distancia)) return previo ?? { tendencia: 'inicio', ancla: Number.NaN };
  if (!previo || !Number.isFinite(previo.ancla)) return { tendencia: 'inicio', ancla: distancia };
  const cambio = distancia - previo.ancla;
  if (cambio <= -umbralM) return { tendencia: 'acercando', ancla: distancia };
  if (cambio >= umbralM) return { tendencia: 'alejando', ancla: distancia };
  if (previo.tendencia === 'acercando' && distancia < previo.ancla) return { tendencia: 'acercando', ancla: distancia };
  if (previo.tendencia === 'alejando' && distancia > previo.ancla) return { tendencia: 'alejando', ancla: distancia };
  return previo;
}

const normalizar360 = (grados: number) => ((grados % 360) + 360) % 360;

/** Ángulo del destino respecto de hacia dónde mira el teléfono: de -180 (izquierda) a 180 (derecha). */
export function rumboRelativo(rumboDestino: number, orientacion: number) {
  const diferencia = normalizar360(rumboDestino - orientacion);
  return diferencia > 180 ? diferencia - 360 : diferencia;
}

export type Giro = 'derecho' | 'derecha' | 'izquierda' | 'atras';

/** Instrucción simple a partir del ángulo relativo. */
export function instruccionGiro(relativo: number): Giro {
  const abs = Math.abs(relativo);
  if (abs <= 25) return 'derecho';
  if (abs >= 135) return 'atras';
  return relativo > 0 ? 'derecha' : 'izquierda';
}

export interface LecturaOrientacion {
  alpha?: number | null;
  absolute?: boolean;
  webkitCompassHeading?: number;
  webkitCompassAccuracy?: number;
}

/**
 * Hacia dónde mira la parte superior del teléfono, en grados desde el norte (0 a 360), o null.
 *
 * - iPhone (Safari) entrega `webkitCompassHeading`, ya medido desde el norte. Un
 *   `webkitCompassAccuracy` negativo significa que la brújula no está calibrada.
 * - Android entrega `alpha` en el evento `deviceorientationabsolute` (absolute = true),
 *   medido en sentido antihorario; un `alpha` no absoluto no sirve porque no parte del norte.
 * `anguloPantalla` corrige la orientación cuando la pantalla está girada.
 */
export function orientacionDesdeLectura(lectura: LecturaOrientacion, anguloPantalla = 0): number | null {
  const pantalla = Number.isFinite(anguloPantalla) ? anguloPantalla : 0;
  const { webkitCompassHeading: brujulaIos, webkitCompassAccuracy: precisionIos } = lectura;
  if (typeof brujulaIos === 'number' && Number.isFinite(brujulaIos)) {
    if (typeof precisionIos === 'number' && precisionIos < 0) return null;
    return normalizar360(brujulaIos + pantalla);
  }
  if (lectura.absolute === true && typeof lectura.alpha === 'number' && Number.isFinite(lectura.alpha)) {
    return normalizar360(360 - lectura.alpha + pantalla);
  }
  return null;
}

/**
 * Promedio circular entre la orientación anterior y una nueva lectura.
 * Promediar grados directamente falla al cruzar el norte (359° y 1° darían 180°).
 */
export function suavizarOrientacion(anterior: number | null, nueva: number, peso = 0.3) {
  if (anterior === null) return normalizar360(nueva);
  const x = (1 - peso) * Math.cos(aRadianes(anterior)) + peso * Math.cos(aRadianes(nueva));
  const y = (1 - peso) * Math.sin(aRadianes(anterior)) + peso * Math.sin(aRadianes(nueva));
  return normalizar360((Math.atan2(y, x) * 180) / Math.PI);
}

const METROS_POR_GRADO_LAT = 111320;

/** Punto a `metros` de `origen` en dirección `rumbo`. Aproximación plana, válida dentro del jardín. */
export function desplazarPunto(origen: Position, rumbo: number, metros: number): Position {
  const norte = metros * Math.cos(aRadianes(rumbo));
  const este = metros * Math.sin(aRadianes(rumbo));
  return {
    lat: origen.lat + norte / METROS_POR_GRADO_LAT,
    lng: origen.lng + este / (METROS_POR_GRADO_LAT * Math.max(Math.cos(aRadianes(origen.lat)), 0.01)),
  };
}

/** Cono (polígono) que muestra en el mapa hacia dónde mira el visitante. */
export function conoOrientacion(origen: Position, orientacion: number, radioM = 18, aperturaGrados = 60, pasos = 8): Position[] {
  const puntos: Position[] = [origen];
  for (let i = 0; i <= pasos; i += 1) {
    const rumbo = orientacion - aperturaGrados / 2 + (aperturaGrados * i) / pasos;
    puntos.push(desplazarPunto(origen, rumbo, radioM));
  }
  return puntos;
}
