import type { ClientRequest } from 'node:http';
import type { ProxyOptions } from 'vite';

const METODOS_LECTURA = new Set(['GET', 'HEAD', 'OPTIONS']);

/**
 * El navegador abre pocas conexiones a la vez con un mismo servidor (unas 6), y aquí la página y las
 * API comparten uno. Si las API no contestan, sus consultas las ocupan todas y la página queda en
 * blanco hasta que el sistema se rinde, más de un minuto después.
 */
export const ESPERA_API_MS = 8000;

/** Corta la consulta si la API no empieza a responder a tiempo, incluso si no logra conectarse. */
export function cortarSinRespuesta(consulta: ClientRequest, espera = ESPERA_API_MS): void {
  const reloj = setTimeout(() => consulta.destroy(new Error(`La API no respondió en ${espera / 1000} s`)), espera);
  const soltar = () => clearTimeout(reloj);
  consulta.once('response', soltar);
  consulta.once('close', soltar);
}

// Solo para el servidor local: el build conserva las URLs públicas de despliegue.
// Con GEO_SOLO_LECTURA=1 (npm run dev:real) se ven los datos reales, pero ningún envío (visitas,
// sugerencias, reportes) sale de este computador: el proxy responde 404 sin contactar al servidor.
export function configurarProxyOficial(env: Record<string, string>, activa: boolean) {
  const define: Record<string, string> = {};
  const proxy: Record<string, ProxyOptions> = {};
  if (!activa) return { define, proxy };

  const soloLectura = env.GEO_SOLO_LECTURA === '1';
  const servicios = [
    ['VITE_BACKEND_URL', '/__api/recursos'],
    ['VITE_BACKEND_URL3', '/__api/visitante'],
  ];
  for (const [variable, prefijo] of servicios) {
    const destino = new URL(env[variable]);
    if (!['http:', 'https:'].includes(destino.protocol) || destino.username || destino.password || destino.search || destino.hash) {
      throw new Error(`${variable}: configura una URL HTTP(S) de API sin credenciales ni consulta`);
    }
    define[`import.meta.env.${variable}`] = JSON.stringify(prefijo);
    proxy[`^${prefijo}(?:/|$)`] = {
      target: destino.href.replace(/\/$/, ''),
      changeOrigin: true,
      // `proxyTimeout` solo corre con la conexión ya abierta: cubre una respuesta que se queda a medias.
      proxyTimeout: ESPERA_API_MS,
      configure: (servidor) => { servidor.on('proxyReq', (consulta) => cortarSinRespuesta(consulta)); },
      rewrite: (ruta) => ruta.slice(prefijo.length) || '/',
      ...(soloLectura ? { bypass: ({ method }) => (METODOS_LECTURA.has(method ?? '') ? undefined : false) } : {}),
    };
  }
  return { define, proxy };
}
