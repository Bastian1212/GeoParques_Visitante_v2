import { dibujarRuta } from '../../../helpers/rutas/dibujo.ts';
import { prepararRuta } from '../../../helpers/rutas/progreso.ts';
import type { RutaNarrada } from '../../../helpers/rutas/ruta.ts';
import { limitar, repartirPuntos, type Punto } from './trazo.ts';
import { CAJA_RUTA, type FormaRuta } from './recorrido.ts';

export interface DibujoSendero {
  forma: FormaRuta;
  /** Posición de cada parada, en porcentaje de la caja del mapa. */
  paradas: Array<{ id: string; izquierda: number; arriba: number }>;
}

/** Convierte una ruta narrada en el dibujo que recorre el sendero de Inicio. */
export function dibujoSendero(ruta: RutaNarrada): DibujoSendero {
  const { ancho, alto, puntos: cantidad } = CAJA_RUTA;
  const posiciones = [...ruta.paradas.map(({ posicion }) => posicion), ...ruta.trazado];
  const { puntos } = dibujarRuta(ruta.trazado, posiciones, ancho, alto, 24);
  const enParadas = puntos.slice(0, ruta.paradas.length);
  const trazado = puntos.slice(ruta.paradas.length).map(({ x, y }): Punto => [x, y]);
  const { acumulado, avanceParada } = prepararRuta(ruta);
  const largo = acumulado[acumulado.length - 1] || 1;
  return {
    forma: { puntos: repartirPuntos(trazado, cantidad), avances: ruta.paradas.map(({ id }) => limitar((avanceParada.get(id) ?? 0) / largo)) },
    paradas: enParadas.map(({ x, y }, i) => ({ id: ruta.paradas[i].id, izquierda: (x / ancho) * 100, arriba: (y / alto) * 100 })),
  };
}
