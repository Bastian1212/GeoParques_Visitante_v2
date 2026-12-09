import { useEffect, useState } from 'react';

export type EstadoPantalla = 'inactiva' | 'encendida' | 'no-disponible';

/**
 * Mantiene la pantalla encendida mientras `activo` sea true: con la pantalla bloqueada el
 * teléfono deja de entregar el GPS y la ruta no avanza.
 * El sistema suelta el bloqueo al cambiar de app; se vuelve a pedir al regresar.
 * Donde no se puede (navegadores antiguos, app instalada en algunos iPhone) devuelve
 * 'no-disponible' para que la interfaz pida dejarla encendida a mano.
 */
export default function usePantallaEncendida(activo: boolean): EstadoPantalla {
  const [estado, setEstado] = useState<EstadoPantalla>('inactiva');

  useEffect(() => {
    if (!activo) { setEstado('inactiva'); return undefined; }
    if (typeof navigator === 'undefined' || !('wakeLock' in navigator)) { setEstado('no-disponible'); return undefined; }
    let vigente = true;
    let bloqueo: WakeLockSentinel | null = null;

    const pedir = () => {
      if (document.visibilityState !== 'visible') return;
      navigator.wakeLock.request('screen').then(
        (nuevo) => {
          if (!vigente) { void nuevo.release(); return; }
          bloqueo = nuevo;
          setEstado('encendida');
          nuevo.addEventListener('release', () => { if (vigente) setEstado('inactiva'); });
        },
        (error: unknown) => {
          if (!vigente) return;
          console.warn('[ruta] no se pudo mantener la pantalla encendida:', error);
          setEstado('no-disponible');
        },
      );
    };

    pedir();
    document.addEventListener('visibilitychange', pedir);
    return () => {
      vigente = false;
      document.removeEventListener('visibilitychange', pedir);
      void bloqueo?.release();
    };
  }, [activo]);

  return estado;
}
