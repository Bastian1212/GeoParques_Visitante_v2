// Después de un deploy, el service worker nuevo se activa de inmediato y borra los archivos de la
// versión anterior. Si una pantalla ya abierta pide uno de esos archivos (Mapa, Especies y QR se
// cargan al abrirlas), la importación falla y Vite emite `vite:preloadError`. Recargar una vez
// trae la versión nueva; si vuelve a fallar enseguida, se deja ver el error para no entrar en bucle.

const CLAVE = 'geoparques:recarga-por-version';
export const VENTANA_SIN_RECARGA_MS = 10000;

type Almacen = Pick<Storage, 'getItem' | 'setItem'>;

/** true si corresponde recargar ahora; registra la recarga para no repetirla dentro de la ventana. */
export function registrarRecargaPorVersion(almacen: Almacen, ahora: number): boolean {
  const ultima = Number(almacen.getItem(CLAVE)) || 0;
  if (ahora - ultima < VENTANA_SIN_RECARGA_MS) return false;
  almacen.setItem(CLAVE, String(ahora));
  return true;
}

export function escucharCambioDeVersion() {
  window.addEventListener('vite:preloadError', (evento) => {
    let recargar = false;
    try {
      recargar = registrarRecargaPorVersion(window.sessionStorage, Date.now());
    } catch {
      // Sin sessionStorage no hay forma de evitar un bucle: se deja ver el error original.
      return;
    }
    if (!recargar) return;
    evento.preventDefault();
    window.location.reload();
  });
}
