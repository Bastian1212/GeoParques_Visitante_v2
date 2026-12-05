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

/**
 * Los QR impresos abren la ficha directamente desde la cámara del teléfono, sin pasar por el
 * escáner de la app. Por eso una carga inicial en la ficha cuenta como escaneo QR (un enlace
 * compartido a la ficha también contará; se aceptó ese costo para no reimprimir los QR).
 */
export function esEntradaDirectaAFicha(pathname: unknown): boolean {
  return typeof pathname === 'string' && /^\/mapa\/ficha-arbol\/[0-9a-f]{24}$/i.test(pathname);
}

export type ErrorCamara ='sin-permiso' | 'no-disponible' | 'error';

export function clasificarErrorCamara(error: unknown): ErrorCamara {
  const nombre = error && typeof error === 'object' && 'name' in error ? error.name : '';
  if (nombre === 'NotAllowedError' || nombre === 'PermissionDeniedError' || nombre === 'SecurityError') return 'sin-permiso';
  if (nombre === 'NotFoundError' || nombre === 'DevicesNotFoundError' || nombre === 'OverconstrainedError') return 'no-disponible';
  return 'error';
}

// @yudiel/react-qr-scanner 2.x estable informa el tipo de falla en `kind` en vez de entregar el
// DOMException; se traduce al nombre que ya clasifica clasificarErrorCamara.
const NOMBRE_POR_TIPO_ESCANER: Readonly<Record<string, string>> = {
  'permission-denied': 'NotAllowedError',
  'insecure-context': 'SecurityError',
  security: 'SecurityError',
  'no-camera': 'NotFoundError',
  overconstrained: 'OverconstrainedError',
};

export interface ErrorEscaner {
  kind: string;
  message: string;
  cause?: unknown;
}

/** Convierte el error del lector en un Error con el nombre de DOMException equivalente. */
export function errorDeEscaner(error: ErrorEscaner): Error {
  const causa = error.cause;
  const nombreCausa = causa && typeof causa === 'object' && 'name' in causa && typeof causa.name === 'string' ? causa.name : '';
  const resultado = new Error(error.message);
  resultado.name = Object.hasOwn(NOMBRE_POR_TIPO_ESCANER, error.kind) ? NOMBRE_POR_TIPO_ESCANER[error.kind] : (nombreCausa || 'Error');
  return resultado;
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
