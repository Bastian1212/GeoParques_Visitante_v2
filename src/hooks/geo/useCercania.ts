import type { Position } from '../../types';
import type { GeoTree } from '../../helpers/geo/cercania';
import { useMemo, useRef } from 'react';
import { agruparPorEspecie, calcularCercanos } from '../../helpers/geo/cercania.ts';
import { CONFIG_GEO } from '../../helpers/geo/config.ts';

/**
 * Árboles y especies cercanas a la posición del visitante.
 * Recuerda qué árboles estaban en la lista para aplicar la histéresis entre lecturas.
 */
export default function useCercania<T extends GeoTree>(arboles: T[], posicion: Position | null) {
  const idsPreviosRef = useRef(new Set<string>());

  return useMemo(() => {
    const cercanos = calcularCercanos(posicion, arboles, CONFIG_GEO, idsPreviosRef.current);
    idsPreviosRef.current = new Set(cercanos.map(({ arbol }) => arbol._id));
    return { arboles: cercanos, especies: agruparPorEspecie(cercanos) };
  }, [arboles, posicion]);
}
