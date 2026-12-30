import { AxiosHeaders, type AxiosAdapter, type AxiosResponse } from 'axios';
import { consultaEspejo, type LeerEspejo } from './espejo.ts';

/** Cuánto se espera a G02 antes de consultar también el espejo. */
export const ESPERA_G02_MS = 5000;
/** Tras una caída, cuánto se usa el espejo directamente, para no esperar en cada pantalla. */
export const PAUSA_G02_MS = 60000;

interface Opciones { original: AxiosAdapter; espejo: LeerEspejo; espera?: number; pausa?: number; ahora?: () => number }

/** Un 200 que no es de la API (la página de un proxy, un wifi con portal) cuenta como falla. */
function comprobar(respuesta: AxiosResponse): AxiosResponse {
  const cuerpo: unknown = typeof respuesta.data === 'string' ? JSON.parse(respuesta.data) : respuesta.data;
  if (!cuerpo || typeof cuerpo !== 'object' || !('data' in cuerpo) || ('status' in cuerpo && cuerpo.status === false)) {
    throw new Error('respuesta-invalida');
  }
  return { ...respuesta, data: cuerpo };
}

/** Sin respuesta o con error del servidor. Un 400 llega rápido: no hace falta dejar de preguntarle. */
function sinServicio(error: unknown): boolean {
  const respuesta = error && typeof error === 'object' && 'response' in error ? error.response as AxiosResponse | undefined : undefined;
  return !respuesta || respuesta.status >= 500;
}

/**
 * Envuelve las lecturas a G02: si falla o tarda, contesta el espejo con la misma forma de respuesta.
 * Cualquier error sirve para pasar al espejo, también un 400: es lo que responde G02 cuando pierde su
 * base de datos. Si G02 solo está lento, gana el primero que conteste. Si fallan los dos, se entrega
 * el error de G02. Los envíos y las rutas que no están copiadas pasan sin cambios.
 */
export function adaptadorConRespaldo({ original, espejo, espera = ESPERA_G02_MS, pausa = PAUSA_G02_MS, ahora = Date.now }: Opciones): AxiosAdapter {
  let caidoHasta = 0;

  return (config) => {
    const consulta = (config.method ?? 'get').toLowerCase() === 'get' ? consultaEspejo(config.url) : null;
    if (!consulta) return original(config);

    return new Promise<AxiosResponse>((resolver, rechazar) => {
      const corte = new AbortController();
      const externa = config.signal;
      let reloj: ReturnType<typeof setTimeout> | undefined;
      let listo = false;
      let g02: 'sin-pedir' | 'pedido' | 'fallo' = 'sin-pedir';
      let copia: 'sin-pedir' | 'pedido' | 'fallo' = 'sin-pedir';
      let errorG02: unknown;

      function terminar(entregar: () => void) {
        if (listo) return;
        listo = true;
        clearTimeout(reloj);
        externa?.removeEventListener?.('abort', cancelar);
        entregar();
        // Suelta la conexión si el espejo ganó: el navegador abre pocas a la vez por servidor.
        corte.abort();
      }
      // Quien pidió ya no lo necesita. Axios convierte este rechazo en su propia cancelación.
      function cancelar() { terminar(() => rechazar(new Error('cancelada'))); }

      function pedirG02() {
        g02 = 'pedido';
        original({ ...config, signal: corte.signal }).then(comprobar).then(
          (respuesta) => {
            if (listo) return;
            caidoHasta = 0;
            terminar(() => resolver({ ...respuesta, config }));
          },
          (error: unknown) => {
            if (listo) return;
            g02 = 'fallo';
            errorG02 = error;
            if (sinServicio(error)) caidoHasta = ahora() + pausa;
            if (copia === 'fallo') terminar(() => rechazar(error));
            else pedirCopia();
          },
        );
      }

      function pedirCopia() {
        if (copia !== 'sin-pedir') return;
        copia = 'pedido';
        espejo(consulta!).then(
          (data) => terminar(() => resolver({ data: { status: true, data }, status: 200, statusText: 'OK', headers: new AxiosHeaders(), config })),
          () => {
            if (listo) return;
            copia = 'fallo';
            if (g02 === 'fallo') terminar(() => rechazar(errorG02));
            else if (g02 === 'sin-pedir') pedirG02();
          },
        );
      }

      if (externa?.aborted) { cancelar(); return; }
      externa?.addEventListener?.('abort', cancelar);
      if (ahora() < caidoHasta) { pedirCopia(); return; }
      reloj = setTimeout(() => { caidoHasta = ahora() + pausa; pedirCopia(); }, espera);
      pedirG02();
    });
  };
}
