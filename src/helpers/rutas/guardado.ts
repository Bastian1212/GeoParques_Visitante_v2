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
  const { visitadas, capsulas, avanceM, entradaM, inicio } = datos as Record<string, unknown>;
  if (!Array.isArray(visitadas) || typeof avanceM !== 'number' || typeof inicio !== 'number') return null;
  if (!Number.isFinite(avanceM) || !Number.isFinite(inicio) || inicio > ahora) return null;
  const conocidos = (lista: unknown[], de: { id: string }[]) => [...new Set(lista.filter((id): id is string => typeof id === 'string' && de.some((relato) => relato.id === id)))];
  return {
    // `capsulas` falta en los avances guardados antes de que existieran.
    estado: { visitadas: conocidos(visitadas, ruta.paradas), capsulas: conocidos(Array.isArray(capsulas) ? capsulas : [], ruta.capsulas), avanceM: Math.min(Math.max(avanceM, 0), ruta.largoM), fueraDeRuta: false, ...(typeof entradaM === 'number' && Number.isFinite(entradaM) ? { entradaM: Math.min(Math.max(entradaM, 0), ruta.largoM) } : {}) },
    inicio,
  };
}

export const escribirRecorrido = ({ estado, inicio }: RecorridoGuardado) =>
  JSON.stringify({ visitadas: estado.visitadas, capsulas: estado.capsulas, avanceM: estado.avanceM, entradaM: estado.entradaM, inicio });
