import { useMemo, useRef } from 'react';
import { agruparPorEspecie, calcularCercanos } from '../../helpers/geo/cercania.js';
import { CONFIG_GEO } from '../../helpers/geo/config.js';

/**
 * Árboles y especies cercanas a la posición del visitante.
 * Recuerda qué árboles estaban en la lista para aplicar la histéresis entre lecturas.
 */
export default function useCercania(arboles, posicion) {
  const idsPreviosRef = useRef(new Set());

  return useMemo(() => {
    const cercanos = calcularCercanos(posicion, arboles, CONFIG_GEO, idsPreviosRef.current);
    idsPreviosRef.current = new Set(cercanos.map(({ arbol }) => arbol._id));
    return { arboles: cercanos, especies: agruparPorEspecie(cercanos) };
  }, [arboles, posicion]);
}
