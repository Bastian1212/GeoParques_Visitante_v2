const RUTA_FICHA = /^\/mapa\/ficha-arbol\/[0-9a-f]{24}$/;

function normalizarHost(valor: string): string | null {
  if (!valor || /[\s/@?#\\]/.test(valor)) return null;
  try {
    const url = new URL(`https://${valor}`);
    return url.host.toLowerCase();
  } catch {
    return null;
  }
}

/** Devuelve exclusivamente una ruta interna, jamás la URL proporcionada por el QR. */
export function obtenerRutaQr(texto: unknown, hostActual: string, hostsAdicionales = ''): string | null {
  if (typeof texto !== 'string' || texto.length > 2048) return null;
  if ([...texto].some((caracter) => caracter.charCodeAt(0) <= 32 || caracter.charCodeAt(0) === 127 || caracter === '\\')) return null;
  // Comprobar también la ruta sin normalizar evita aceptar /otro/../mapa y escapes equivalentes.
  const partes = /^https?:\/\/[^/?#]+(\/[^?#]*)$/i.exec(texto);
  if (!partes || !RUTA_FICHA.test(partes[1])) return null;
  try {
    const url = new URL(texto);
    if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password || url.search || url.hash) return null;
    if (url.pathname !== partes[1]) return null;
    const permitidos = new Set([hostActual, ...hostsAdicionales.split(',')].map((host) => normalizarHost(host.trim())).filter((host): host is string => host !== null));
    return permitidos.has(url.host.toLowerCase()) ? url.pathname : null;
  } catch {
    return null;
  }
}

export type ErrorCamara = 'sin-permiso' | 'no-disponible' | 'error';

export function clasificarErrorCamara(error: unknown): ErrorCamara {
  const nombre = error && typeof error === 'object' && 'name' in error ? error.name : '';
  if (nombre === 'NotAllowedError' || nombre === 'PermissionDeniedError' || nombre === 'SecurityError') return 'sin-permiso';
  if (nombre === 'NotFoundError' || nombre === 'DevicesNotFoundError' || nombre === 'OverconstrainedError') return 'no-disponible';
  return 'error';
}

export function esErrorLectura(error: unknown): boolean {
  if (!error || typeof error !== 'object') return false;
  let nombre: unknown = 'name' in error ? error.name : '';
  // El paquete beta minifica Error.name; ZXing conserva la clase original en getKind().
  if ('getKind' in error && typeof error.getKind === 'function') {
    try { nombre = error.getKind(); } catch { return false; }
  }
  return typeof nombre === 'string' && ['NotFoundException', 'ChecksumException', 'FormatException', 'ReaderException', 'IndexSizeError'].includes(nombre);
}
