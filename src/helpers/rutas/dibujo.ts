import type { Position } from '../../types.ts';
import { aRadianes } from '../geo/distancia.ts';

// Dibujo del sendero en SVG (tarjetas de la lista e Inicio): no necesita el mapa para que cada
// ruta se reconozca por su forma.

const METROS_POR_GRADO = 111320;

export interface DibujoRuta {
  /** Atributo `d` del trazado. */
  linea: string;
  /** Posición de cada punto pedido (las paradas), en el mismo orden. */
  puntos: Array<{ x: number; y: number }>;
}

/**
 * Ajusta el trazado a una caja de `ancho` × `alto` con `margen` libre, sin deformarlo (misma escala
 * en ambos ejes y el norte arriba). Un trazado vacío devuelve un dibujo vacío.
 */
export function dibujarRuta(trazado: Position[], puntos: Position[], ancho: number, alto: number, margen: number): DibujoRuta {
  if (trazado.length === 0) return { linea: '', puntos: [] };
  const latMedia = trazado.reduce((suma, { lat }) => suma + lat, 0) / trazado.length;
  const factorLng = Math.cos(aRadianes(latMedia));
  const plano = ({ lat, lng }: Position) => ({ x: lng * factorLng * METROS_POR_GRADO, y: -lat * METROS_POR_GRADO });
  const enPlano = trazado.map(plano);
  const xs = enPlano.map(({ x }) => x);
  const ys = enPlano.map(({ y }) => y);
  const minX = Math.min(...xs);
  const minY = Math.min(...ys);
  const anchoM = Math.max(...xs) - minX;
  const altoM = Math.max(...ys) - minY;
  // Con un trazado recto (ancho o alto 0) la escala la decide el otro eje.
  const escalas = [anchoM > 0 ? (ancho - 2 * margen) / anchoM : Infinity, altoM > 0 ? (alto - 2 * margen) / altoM : Infinity];
  const escala = Math.min(...escalas) === Infinity ? 1 : Math.min(...escalas);
  const origenX = (ancho - anchoM * escala) / 2;
  const origenY = (alto - altoM * escala) / 2;
  const aCaja = (punto: Position) => {
    const { x, y } = plano(punto);
    return { x: Math.round((origenX + (x - minX) * escala) * 10) / 10, y: Math.round((origenY + (y - minY) * escala) * 10) / 10 };
  };
  const linea = trazado.map(aCaja).map(({ x, y }, i) => `${i === 0 ? 'M' : 'L'}${x} ${y}`).join(' ');
  return { linea, puntos: puntos.map(aCaja) };
}
