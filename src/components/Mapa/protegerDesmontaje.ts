import type { Map as MapaLeaflet } from 'leaflet';

/**
 * Leaflet 1.9.4 cierra cada animación de zoom con un setTimeout anónimo de 250 ms que
 * map.remove() no cancela. Si el mapa se desmonta en esa ventana (por ejemplo, al cambiar de
 * pantalla justo después de centrar o de iniciar "Ir a la especie"), el temporizador corre igual
 * y falla con "Cannot read properties of undefined (reading '_leaflet_pos')".
 *
 * Ese temporizador no hace nada cuando `_animatingZoom` es false, así que se apaga al descargar
 * el mapa. Es un campo interno: revisar esta protección al actualizar Leaflet (la 2.x lo cambia).
 */
export function protegerDesmontajeMapa(mapa: MapaLeaflet): void {
  mapa.once('unload', () => {
    (mapa as unknown as { _animatingZoom?: boolean })._animatingZoom = false;
  });
}
