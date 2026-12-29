import type { FuenteSupabase } from '../rutas/fuente.ts';

// Cuenta cuánta gente usa la app y los senderos, sin saber quién es: solo viaja un código al azar que
// cambia cada día. La tabla y sus permisos están en dev/estadisticas/estadisticas.sql.

export type EventoSendero = 'ver' | 'comenzar' | 'terminar';
interface Registro { evento: 'ingreso' | EventoSendero; sendero_id: string | null; visitante: string }
interface Guardado { dia: string; visitante: string; hechos: string[]; pendientes: Registro[] }

export interface Entorno {
  fuente: FuenteSupabase;
  almacen: Pick<Storage, 'getItem' | 'setItem'>;
  pedir: typeof fetch;
  hoy: () => string;
  codigo: () => string;
}

const CLAVE = 'geoparques-estadisticas';
/** En el bosque la señal se corta: lo que no se pudo enviar espera, hasta este máximo. */
const MAX_PENDIENTES = 40;

function leer(almacen: Entorno['almacen']): Guardado | null {
  try {
    const guardado = JSON.parse(almacen.getItem(CLAVE) ?? 'null') as Guardado | null;
    return guardado && typeof guardado.visitante === 'string' && Array.isArray(guardado.hechos) && Array.isArray(guardado.pendientes) ? guardado : null;
  } catch { return null; }
}

export function crearRegistro({ fuente, almacen, pedir, hoy, codigo }: Entorno) {
  // En memoria por si el navegador no deja guardar (modo privado).
  let estado = leer(almacen);
  let enviando: Promise<void> | null = null;
  const guardar = () => { try { almacen.setItem(CLAVE, JSON.stringify(estado)); } catch { /* Sigue en memoria. */ } };

  function anotar(evento: Registro['evento'], senderoId: string | null) {
    const dia = hoy();
    if (estado?.dia !== dia) {
      estado = { dia, visitante: codigo(), hechos: [], pendientes: estado?.pendientes ?? [] };
      // La app puede quedar abierta de un día para otro: el nuevo código también cuenta como ingreso.
      if (evento !== 'ingreso') anotar('ingreso', null);
    }
    const hecho = `${evento}:${senderoId ?? ''}`;
    if (!estado || estado.hechos.includes(hecho)) return;
    estado.hechos.push(hecho);
    estado.pendientes = [...estado.pendientes, { evento, sendero_id: senderoId, visitante: estado.visitante }].slice(-MAX_PENDIENTES);
    guardar();
  }

  async function vaciar() {
    while (estado?.pendientes.length) {
      const [registro] = estado.pendientes;
      try {
        const { status } = await pedir(`${fuente.url}/rest/v1/estadisticas`, {
          method: 'POST',
          headers: { apikey: fuente.clave, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
          body: JSON.stringify(registro),
          credentials: 'omit',
          redirect: 'error',
          keepalive: true,
        });
        // 409: ya estaba. Otro 4xx no se arregla reintentando, salvo la espera que pide el servidor.
        if (status >= 500 || status === 408 || status === 429) return;
      } catch { return; } // Sin señal: queda para la próxima.
      estado.pendientes = estado.pendientes.filter((otro) => otro !== registro);
      guardar();
    }
  }

  /** Envía lo pendiente, de a uno. Nunca falla: las estadísticas no deben molestar la visita. */
  function enviar(): Promise<void> {
    enviando ??= vaciar().finally(() => { enviando = null; });
    return enviando;
  }

  return {
    enviar,
    ingreso: () => { anotar('ingreso', null); return enviar(); },
    sendero: (evento: EventoSendero, id: string) => { anotar(evento, id); return enviar(); },
  };
}
