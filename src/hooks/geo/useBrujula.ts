import { useEffect, useState } from 'react';
import { orientacionDesdeLectura, rumboRelativo, suavizarOrientacion, type LecturaOrientacion } from '../../helpers/geo/orientacion.ts';

export type PermisoBrujula = 'pendiente' | 'concedido' | 'denegado';

// Mover la flecha más seguido no ayuda a caminar y obliga a redibujar el mapa.
const INTERVALO_MINIMO_MS = 200;
const CAMBIO_MINIMO_GRADOS = 3;

type ConstructorOrientacion = typeof DeviceOrientationEvent & { requestPermission?: () => Promise<PermissionState> };

/**
 * iPhone (iOS 13+) exige pedir permiso de "movimiento y orientación" dentro de un toque del
 * visitante: esta función debe llamarse directamente en el manejador del clic, sin un await
 * antes. Donde no hace falta permiso (Android, computador) resuelve 'concedido' al instante.
 */
export function solicitarPermisoBrujula(): Promise<Exclude<PermisoBrujula, 'pendiente'>> {
  const Evento = typeof window === 'undefined' ? undefined : (window.DeviceOrientationEvent as ConstructorOrientacion | undefined);
  if (!Evento) return Promise.resolve('denegado');
  if (typeof Evento.requestPermission !== 'function') return Promise.resolve('concedido');
  return Evento.requestPermission().then(
    (respuesta) => (respuesta === 'granted' ? 'concedido' : 'denegado'),
    () => 'denegado',
  );
}

/**
 * Hacia dónde mira el teléfono (grados desde el norte) mientras `activo` sea true, o null si
 * el dispositivo no tiene brújula o todavía no entrega una lectura confiable.
 * La lectura se queda en el teléfono: no se envía ni se guarda.
 */
export default function useBrujula(activo: boolean): number | null {
  const [orientacion, setOrientacion] = useState<number | null>(null);

  useEffect(() => {
    if (!activo || typeof window === 'undefined' || !('DeviceOrientationEvent' in window)) return undefined;

    // Android ofrece un evento con el norte como referencia; iPhone agrega la brújula al evento normal.
    const nombreEvento = 'ondeviceorientationabsolute' in window ? 'deviceorientationabsolute' : 'deviceorientation';
    let suavizada: number | null = null;
    let publicada: number | null = null;
    let ultimaPublicacion = 0;

    const alLeer = (evento: Event) => {
      const grados = orientacionDesdeLectura(evento as DeviceOrientationEvent & LecturaOrientacion, window.screen?.orientation?.angle ?? 0);
      if (grados === null) return;
      suavizada = suavizarOrientacion(suavizada, grados);
      const ahora = Date.now();
      const esPrimera = publicada === null;
      if (!esPrimera && (ahora - ultimaPublicacion < INTERVALO_MINIMO_MS || Math.abs(rumboRelativo(suavizada, publicada as number)) < CAMBIO_MINIMO_GRADOS)) return;
      publicada = suavizada;
      ultimaPublicacion = ahora;
      setOrientacion(Math.round(suavizada) % 360);
    };

    window.addEventListener(nombreEvento, alLeer);
    return () => {
      window.removeEventListener(nombreEvento, alLeer);
      setOrientacion(null);
    };
  }, [activo]);

  return activo ? orientacion : null;
}
