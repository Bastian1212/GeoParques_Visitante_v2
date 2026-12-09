import type { EstadoRuta } from './progreso.ts';
import type { RutaNarrada } from './ruta.ts';

// El avance se guarda en la pestaña (sessionStorage): iPhone recarga las páginas en segundo plano
// y el visitante no debe volver a escuchar las paradas ya escuchadas. No sale del teléfono.

export interface RecorridoGuardado { estado: EstadoRuta; inicio: number }

export const claveRecorrido = (idRuta: string) => `geoparques:ruta:${idRuta}`;

/** Lee un avance guardado; cualquier dato que no calce con la ruta se descarta. */
export function leerRecorrido(texto: string | null, ruta: RutaNarrada, ahora = Date.now()): RecorridoGuardado | null {
  if (!texto) return null;
  let datos: unknown;
  try {
    datos = JSON.parse(texto);
  } catch {
    return null; // Guardado corrupto: se empieza de cero.
  }
  if (!datos || typeof datos !== 'object') return null;
  const { visitadas, avanceM, inicio } = datos as Record<string, unknown>;
  if (!Array.isArray(visitadas) || typeof avanceM !== 'number' || typeof inicio !== 'number') return null;
  if (!Number.isFinite(avanceM) || !Number.isFinite(inicio) || inicio > ahora) return null;
  const ids = new Set(ruta.paradas.map(({ id }) => id));
  const validas = [...new Set(visitadas.filter((id): id is string => typeof id === 'string' && ids.has(id)))];
  return {
    estado: { visitadas: validas, avanceM: Math.min(Math.max(avanceM, 0), ruta.largoM), fueraDeRuta: false },
    inicio,
  };
}

export const escribirRecorrido = ({ estado, inicio }: RecorridoGuardado) =>
  JSON.stringify({ visitadas: estado.visitadas, avanceM: estado.avanceM, inicio });
