import type { GPSPosition } from '../types';

let posicionConsentida: GPSPosition | null = null;

// Solo el seguimiento activado por el visitante publica aquí; nunca se solicita otro permiso.
export function guardarPosicion(posicion: GPSPosition | null) {
  posicionConsentida = posicion ? { ...posicion } : null;
}

export default {
  async obtenerPosicionFormateada() {
    if (!posicionConsentida || Date.now() - posicionConsentida.tiempo > 60000) return null;
    // Se conserva el orden histórico del backend hasta migrar los datos existentes.
    return { type: 'Point', coordinates: [posicionConsentida.lat, posicionConsentida.lng] };
  },
};
