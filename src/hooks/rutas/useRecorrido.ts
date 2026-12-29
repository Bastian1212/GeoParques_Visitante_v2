import { useCallback, useEffect, useMemo, useReducer, useRef } from 'react';
import useGeolocalizacion from '../geo/useGeolocalizacion';
import type { Position } from '../../types.ts';
import { claveRecorrido, escribirRecorrido, leerRecorrido } from '../../helpers/rutas/guardado.ts';
import { CONFIG_RUTA, ESTADO_INICIAL_RUTA, avanzarRuta, prepararRuta, type EstadoRuta, type LecturaRuta, type RutaPreparada } from '../../helpers/rutas/progreso.ts';
import type { Capsula, ParadaRuta, RutaNarrada } from '../../helpers/rutas/ruta.ts';
import type { EstadoNarracion } from './useNarracion';

// Silencio entre el relato que termina y la parada que esperaba.
const RESPIRO_MS = 1500;

interface Estado {
  activo: boolean;
  avance: EstadoRuta;
  inicio: number;
  lectura: LecturaRuta | null;
  /** Última parada alcanzada y un contador, para reaccionar una vez por llegada. */
  llegada: { parada: ParadaRuta; vez: number } | null;
  /** Parada a la que llegó mientras sonaba el relato de otra. */
  enEspera: ParadaRuta | null;
  /** Cápsula en curso; la quita una llegada o el visitante al omitirla. */
  capsula: Capsula | null;
  /** Cuántas veces ha empezado una cápsula, para reaccionar una vez por cada una. */
  vecesCapsula: number;
}

type Accion =
  | { tipo: 'comenzar'; avance: EstadoRuta; inicio: number }
  | { tipo: 'posicion'; preparada: RutaPreparada; posicion: Position & { precision?: number }; narracion: EstadoNarracion }
  | { tipo: 'escuchar'; parada: ParadaRuta }
  | { tipo: 'escuchar-capsula'; capsula: Capsula }
  | { tipo: 'omitir-capsula' }
  | { tipo: 'terminar' };

const INICIAL: Estado = { activo: false, avance: ESTADO_INICIAL_RUTA, inicio: 0, lectura: null, llegada: null, enEspera: null, capsula: null, vecesCapsula: 0 };

function conCapsula(estado: Estado, capsula: Capsula): Estado {
  const oidas = estado.avance.capsulas.includes(capsula.id) ? estado.avance.capsulas : [...estado.avance.capsulas, capsula.id];
  return { ...estado, avance: { ...estado.avance, capsulas: oidas }, capsula, vecesCapsula: estado.vecesCapsula + 1 };
}

function reducir(estado: Estado, accion: Accion): Estado {
  switch (accion.tipo) {
    case 'comenzar':
      return { ...INICIAL, activo: true, avance: accion.avance, inicio: accion.inicio };
    case 'posicion': {
      if (!estado.activo) return estado;
      const pausada = accion.narracion === 'pausada';
      const narrando = pausada || accion.narracion === 'sonando';
      const enCurso = narrando && !estado.capsula && estado.llegada ? { parada: estado.llegada.parada, pausada } : null;
      const lectura = avanzarRuta(accion.preparada, estado.avance, accion.posicion, CONFIG_RUTA, narrando, enCurso);
      const siguiente = { ...estado, avance: lectura.estado, lectura, enEspera: lectura.enEspera ?? estado.enEspera };
      if (lectura.llegada) return { ...siguiente, enEspera: null, llegada: { parada: lectura.llegada, vez: (estado.llegada?.vez ?? 0) + 1 }, capsula: null };
      if (lectura.capsula) return conCapsula(siguiente, lectura.capsula);
      return siguiente;
    }
    case 'escuchar': {
      // Sin GPS (o si el visitante prefiere) una parada se escucha a mano y cuenta como visitada.
      if (!estado.activo) return estado;
      const visitadas = estado.avance.visitadas.includes(accion.parada.id) ? estado.avance.visitadas : [...estado.avance.visitadas, accion.parada.id];
      return { ...estado, avance: { ...estado.avance, visitadas }, enEspera: null, llegada: { parada: accion.parada, vez: (estado.llegada?.vez ?? 0) + 1 }, capsula: null };
    }
    case 'escuchar-capsula':
      return estado.activo ? conCapsula(estado, accion.capsula) : estado;
    case 'omitir-capsula':
      return { ...estado, capsula: null };
    case 'terminar':
      return INICIAL;
    default:
      return estado;
  }
}

const almacen = () => { try { return window.sessionStorage; } catch { return null; } }; // Bloqueado en modo privado estricto.

/**
 * Recorrido de una ruta: avanza con cada lectura del GPS, avisa cada llegada a una parada y
 * guarda lo escuchado en la pestaña para retomarlo si el teléfono recarga la página. Mientras
 * hay un relato en curso no empieza ninguna cápsula, y la parada siguiente espera a que termine.
 */
export default function useRecorrido(ruta: RutaNarrada | null, narracion: EstadoNarracion) {
  const preparada = useMemo(() => (ruta ? prepararRuta(ruta) : null), [ruta]);
  const [estado, despachar] = useReducer(reducir, INICIAL);
  // El GPS solo corre durante el recorrido.
  const gps = useGeolocalizacion(estado.activo);
  const { posicion } = gps;

  // Solo cuenta al llegar una lectura: que termine un relato no debe reprocesar la posición vieja.
  const narracionAhora = useRef(narracion);
  useEffect(() => { narracionAhora.current = narracion; }, [narracion]);
  useEffect(() => {
    if (preparada && posicion) despachar({ tipo: 'posicion', preparada, posicion, narracion: narracionAhora.current });
  }, [preparada, posicion]);

  // Terminó el relato: tras un respiro sigue la parada que esperaba.
  const { enEspera } = estado;
  useEffect(() => {
    if (!enEspera || narracion === 'sonando' || narracion === 'pausada') return;
    const reloj = window.setTimeout(() => despachar({ tipo: 'escuchar', parada: enEspera }), RESPIRO_MS);
    return () => window.clearTimeout(reloj);
  }, [enEspera, narracion]);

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
  const escucharCapsula = useCallback((capsula: Capsula) => despachar({ tipo: 'escuchar-capsula', capsula }), []);
  const omitirCapsula = useCallback(() => despachar({ tipo: 'omitir-capsula' }), []);

  const visitadas = useMemo(() => new Set(estado.avance.visitadas), [estado.avance.visitadas]);
  // Sin lectura del GPS la próxima es la primera parada sin escuchar.
  const proxima = estado.lectura ? estado.lectura.proxima : ruta?.paradas.find(({ id }) => !visitadas.has(id)) ?? null;
  // Termina al escuchar todo, o al llegar caminando a la última parada aunque se haya saltado
  // alguna (quien entra a mitad de ruta): el resumen le ofrece las que faltaron.
  const ultima = ruta?.paradas.at(-1);
  const enElFinal = Boolean(ultima && preparada && visitadas.has(ultima.id)
    && estado.avance.avanceM >= (preparada.avanceParada.get(ultima.id) ?? Infinity) - CONFIG_RUTA.radioParadaM);
  const terminada = Boolean(ruta && ruta.paradas.length > 0 && (enElFinal || ruta.paradas.every(({ id }) => visitadas.has(id))));

  return { ...estado, gps, preparada, visitadas, proxima, terminada, comenzar, terminar, escuchar, escucharCapsula, omitirCapsula };
}
