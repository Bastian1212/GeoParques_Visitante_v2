import type { FuenteSupabase } from '../rutas/fuente.ts';

// Copia de solo lectura de GeoApi (G02) en Supabase, para cuando el servidor no responde. Cada fila
// de `espejo_g02` guarda en `datos` la lista que entrega una consulta de G02.

const MEMORIA_MS = 10 * 60 * 1000;
const ESPERA_MS = 15000;
const LISTAS = new Set(['arboles', 'arboles-habilitados', 'fichas', 'ficha-informativa-habilitados', 'viewpointcard', 'totems']);
const DETALLE = /^(fichas|senderos|arboles-filter-ficha)\/([a-f\d]{24})$/i;

export interface ConsultaEspejo { recurso: string; elegir: (lista: unknown[]) => unknown }
export type LeerEspejo = (consulta: ConsultaEspejo) => Promise<unknown>;

const campo = (dato: unknown, nombre: string): string => {
  const valor = dato && typeof dato === 'object' ? (dato as Record<string, unknown>)[nombre] : undefined;
  return typeof valor === 'string' ? valor.toLowerCase() : '';
};

/** Qué fila del espejo contesta una dirección de G02, o null si no está copiada. */
export function consultaEspejo(direccion = ''): ConsultaEspejo | null {
  const ruta = direccion.replace(/^\/+/, '');
  if (LISTAS.has(ruta)) return { recurso: ruta, elegir: (lista) => lista };
  const detalle = DETALLE.exec(ruta);
  if (!detalle) return null;
  const [, tipo, idPedido] = detalle;
  const id = idPedido.toLowerCase();
  if (tipo.toLowerCase() === 'arboles-filter-ficha') {
    return { recurso: 'arboles', elegir: (lista) => lista.filter((arbol) => campo(arbol, 'treeCard') === id) };
  }
  return { recurso: tipo.toLowerCase(), elegir: (lista) => lista.find((dato) => campo(dato, '_id') === id) };
}

/**
 * Lee el espejo y recuerda cada lista unos minutos: la app repite algunas consultas cada 15 segundos,
 * y durante una caída cada teléfono gastaría la cuota de descarga de Supabase.
 */
export function crearEspejo({ url, clave }: FuenteSupabase, pedir: typeof fetch = (...pedido) => fetch(...pedido), ahora: () => number = Date.now): LeerEspejo {
  const memoria = new Map<string, { lista: Promise<unknown[]>; vence: number }>();

  async function descargar(recurso: string): Promise<unknown[]> {
    const respuesta = await pedir(`${url}/rest/v1/espejo_g02?select=datos&recurso=eq.${recurso}`, {
      headers: { apikey: clave },
      credentials: 'omit',
      // Seguir una redirección podría llevar la clave a otro servidor.
      redirect: 'error',
      signal: AbortSignal.timeout(ESPERA_MS),
    });
    if (!respuesta.ok) throw new Error(`El espejo respondió ${respuesta.status} al pedir ${recurso}`);
    const filas: unknown = await respuesta.json();
    const datos: unknown = Array.isArray(filas) ? filas[0]?.datos : undefined;
    if (!Array.isArray(datos)) throw new Error(`El espejo no tiene ${recurso}`);
    return datos;
  }

  return async ({ recurso, elegir }) => {
    let guardada = memoria.get(recurso);
    if (!guardada || ahora() >= guardada.vence) {
      const nueva = { lista: descargar(recurso), vence: ahora() + MEMORIA_MS };
      memoria.set(recurso, nueva);
      // Una falla no se recuerda: el próximo intento vuelve a pedir.
      nueva.lista.catch(() => { if (memoria.get(recurso) === nueva) memoria.delete(recurso); });
      guardada = nueva;
    }
    const dato = elegir(await guardada.lista);
    if (dato === undefined) throw new Error(`El espejo no tiene ese dato en ${recurso}`);
    return dato;
  };
}
