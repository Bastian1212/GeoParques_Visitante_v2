import type { BrowserContext } from 'playwright';

interface PuntoSimulado { latitude: number; longitude: number; accuracy: number }
interface GpsSimulado { calls: number; oneshot: number; cleared: number; active: number; denied: boolean; point: PuntoSimulado; time: number }
declare global {
  // eslint-disable-next-line no-unused-vars -- amplía el Window global de las funciones serializadas por Playwright.
  interface Window {
    __gps: GpsSimulado;
    __emitGPS: (lat: number, lng: number) => void;
  }
}

export async function simularGpsYCamara(contexto: BrowserContext): Promise<void> {
  await contexto.addInitScript(() => {
    const callbacks = new Map<number, PositionCallback>();
    let siguienteId = 0;
    window.__gps = { calls: 0, oneshot: 0, cleared: 0, active: 0, denied: false, point: { latitude: -39.8040, longitude: -73.2503, accuracy: 5 }, time: Date.now() };
    const posicion = (): GeolocationPosition => {
      const valores = { ...window.__gps.point, altitude: null, altitudeAccuracy: null, heading: null, speed: null };
      const coords: GeolocationCoordinates = { ...valores, toJSON: () => valores };
      const timestamp = window.__gps.time;
      return { coords, timestamp, toJSON: () => ({ coords: valores, timestamp }) };
    };
    navigator.geolocation.watchPosition = (success, error) => {
      const id = ++siguienteId;
      const gps = window.__gps;
      gps.calls += 1;
      if (gps.denied) {
        setTimeout(() => error?.({ code: 1, message: 'Permiso denegado simulado', PERMISSION_DENIED: 1, POSITION_UNAVAILABLE: 2, TIMEOUT: 3 }), 0);
      } else {
        callbacks.set(id, success);
        gps.active = callbacks.size;
        setTimeout(() => { if (callbacks.has(id)) success(posicion()); }, 0);
      }
      return id;
    };
    navigator.geolocation.clearWatch = (id) => {
      callbacks.delete(id);
      window.__gps.cleared += 1;
      window.__gps.active = callbacks.size;
    };
    navigator.geolocation.getCurrentPosition = () => { window.__gps.oneshot += 1; throw new Error('GPS implícito'); };
    window.__emitGPS = (lat, lng) => {
      window.__gps.point = { latitude: lat, longitude: lng, accuracy: 5 };
      window.__gps.time += 20000;
      for (const success of callbacks.values()) success(posicion());
    };
    if (navigator.mediaDevices) navigator.mediaDevices.getUserMedia = async () => { throw new DOMException('denied', 'NotAllowedError'); };
  });
}

export async function rechazarGpsImplicito(contexto: BrowserContext): Promise<void> {
  await contexto.addInitScript(() => {
    navigator.geolocation.watchPosition = () => { throw new Error('GPS inesperado'); };
    navigator.geolocation.getCurrentPosition = () => { throw new Error('GPS inesperado'); };
  });
}
