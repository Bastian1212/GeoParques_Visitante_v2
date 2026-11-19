import type { ProxyOptions } from 'vite';

// Solo para el servidor local: el build conserva las URLs públicas de despliegue.
export function configurarProxyOficial(env: Record<string, string>, activa: boolean) {
  const define: Record<string, string> = {};
  const proxy: Record<string, ProxyOptions> = {};
  if (!activa) return { define, proxy };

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
      rewrite: (ruta) => ruta.slice(prefijo.length) || '/',
    };
  }
  return { define, proxy };
}
