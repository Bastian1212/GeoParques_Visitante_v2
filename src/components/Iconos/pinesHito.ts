import type { TipoHito } from './svgPinHito';
import { divIcon } from 'leaflet';
import { anclaDePunta, svgPinHito } from './svgPinHito.ts';

export { COLORES_HITO, TIPOS_HITO, svgPinHito } from './svgPinHito.ts';

const TAMANO_NORMAL: [number, number] = [28, 36];
const TAMANO_DESTACADO: [number, number] = [36, 46];

/**
 * Crea el ícono de Leaflet para un hito del mapa.
 *
 * El ancla se calcula desde la geometría del pin para que la punta (y no el borde inferior de la
 * caja, que deja 2 unidades de aire bajo la punta) caiga sobre la coordenada. Con los tamaños
 * actuales resulta [14, 34] y, destacado, [18, 43]. El código anterior usaba [25, 20], que dejaba
 * el ícono desplazado respecto del punto real.
 *
 * @param {'arbol'|'info'|'totem'|'mirador'} tipo
 * @param {{ destacado?: boolean }} [opciones] destacado: versión más grande para el hito seleccionado
 * @returns {import('leaflet').DivIcon}
 * @throws {Error} si el tipo no existe
 */
export function crearIconoHito(tipo: TipoHito, { destacado = false } = {}) {
  const tamano = destacado ? TAMANO_DESTACADO : TAMANO_NORMAL;
  return divIcon({
    html: svgPinHito(tipo, { tamano }),
    // Clase propia en lugar de 'leaflet-div-icon', que agrega fondo blanco y borde al marcador.
    className: 'pin-hito',
    iconSize: tamano,
    iconAnchor: anclaDePunta(tamano),
  });
}
