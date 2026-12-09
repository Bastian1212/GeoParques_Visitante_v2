import { useCallback, useEffect, useMemo, useReducer } from 'react';
import useGeolocalizacion from '../geo/useGeolocalizacion';
import type { Position } from '../../types.ts';
import { claveRecorrido, escribirRecorrido, leerRecorrido } from '../../helpers/rutas/guardado.ts';
import { ESTADO_INICIAL_RUTA, avanzarRuta, prepararRuta, type EstadoRuta, type LecturaRuta, type RutaPreparada } from '../../helpers/rutas/progreso.ts';
import type { ParadaRuta, RutaNarrada } from '../../helpers/rutas/ruta.ts';

interface Estado {
  activo: boolean;
  avance: EstadoRuta;
  inicio: number;
  lectura: LecturaRuta | null;
  /** Última parada alcanzada y un contador, para reaccionar una vez por llegada. */
  llegada: { parada: ParadaRuta; vez: number } | null;
}

type Accion =
  | { tipo: 'comenzar'; avance: EstadoRuta; inicio: number }
  | { tipo: 'posicion'; preparada: RutaPreparada; posicion: Position & { precision?: number } }
  | { tipo: 'escuchar'; parada: ParadaRuta }
  | { tipo: 'terminar' };

const INICIAL: Estado = { activo: false, avance: ESTADO_INICIAL_RUTA, inicio: 0, lectura: null, llegada: null };

function reducir(estado: Estado, accion: Accion): Estado {
  switch (accion.tipo) {
    case 'comenzar':
      return { ...INICIAL, activo: true, avance: accion.avance, inicio: accion.inicio };
    case 'posicion': {
      if (!estado.activo) return estado;
      const lectura = avanzarRuta(accion.preparada, estado.avance, accion.posicion);
      const llegada = lectura.llegada ? { parada: lectura.llegada, vez: (estado.llegada?.vez ?? 0) + 1 } : estado.llegada;
      return { ...estado, avance: lectura.estado, lectura, llegada };
    }
    case 'escuchar': {
      // Sin GPS (o si el visitante prefiere) una parada se escucha a mano y cuenta como visitada.
      if (!estado.activo) return estado;
      const visitadas = estado.avance.visitadas.includes(accion.parada.id) ? estado.avance.visitadas : [...estado.avance.visitadas, accion.parada.id];
      return { ...estado, avance: { ...estado.avance, visitadas }, llegada: { parada: accion.parada, vez: (estado.llegada?.vez ?? 0) + 1 } };
    }
    case 'terminar':
      return INICIAL;
    default:
      return estado;
  }
}

const almacen = () => { try { return window.sessionStorage; } catch { return null; } }; // Bloqueado en modo privado estricto.

/**
 * Recorrido de una ruta: avanza con cada lectura del GPS, avisa cada llegada a una parada y
 * guarda lo escuchado en la pestaña para retomarlo si el teléfono recarga la página.
 */
export default function useRecorrido(ruta: RutaNarrada | null) {
  const preparada = useMemo(() => (ruta ? prepararRuta(ruta) : null), [ruta]);
  const [estado, despachar] = useReducer(reducir, INICIAL);
  // El GPS solo corre durante el recorrido.
  const gps = useGeolocalizacion(estado.activo);
  const { posicion } = gps;

  useEffect(() => {
    if (preparada && posicion) despachar({ tipo: 'posicion', preparada, posicion });
  }, [preparada, posicion]);

  useEffect(() => {
    if (!estado.activo || !ruta) return;
    almacen()?.setItem(claveRecorrido(ruta.id), escribirRecorrido({ estado: estado.avance, inicio: estado.inicio }));
  }, [estado.activo, estado.avance, estado.inicio, ruta]);

  const comenzar = useCallback(() => {
    if (!ruta) return;
    const guardado = leerRecorrido(almacen()?.getItem(claveRecorrido(ruta.id)) ?? null, ruta);
    despachar({ tipo: 'comenzar', avance: guardado?.estado ?? ESTADO_INICIAL_RUTA, inicio: guardado?.inicio ?? Date.now() });
  }, [ruta]);

  const terminar = useCallback(() => {
    if (ruta) almacen()?.removeItem(claveRecorrido(ruta.id));
    despachar({ tipo: 'terminar' });
  }, [ruta]);

  const escuchar = useCallback((parada: ParadaRuta) => despachar({ tipo: 'escuchar', parada }), []);

  const visitadas = useMemo(() => new Set(estado.avance.visitadas), [estado.avance.visitadas]);
  // Sin lectura del GPS la próxima es la primera parada sin escuchar.
  const proxima = estado.lectura ? estado.lectura.proxima : ruta?.paradas.find(({ id }) => !visitadas.has(id)) ?? null;
  const terminada = Boolean(ruta && ruta.paradas.length > 0 && ruta.paradas.every(({ id }) => visitadas.has(id)));

  return { ...estado, gps, preparada, visitadas, proxima, terminada, comenzar, terminar, escuchar };
}
