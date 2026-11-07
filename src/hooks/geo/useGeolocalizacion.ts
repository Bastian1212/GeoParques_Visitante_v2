import type { GPSPosition } from '../../types';
import { guardarPosicion } from '../../helpers/GeoPosicion';
import { useEffect, useState } from 'react';
import { CONFIG_GEO } from '../../helpers/geo/config.ts';
import { crearFiltroPosicion } from '../../helpers/geo/suavizado.ts';

// Una sola suscripción al GPS, en lugar de varios setInterval con getCurrentPosition.
const OPCIONES_GPS = { enableHighAccuracy: true, maximumAge: 5000, timeout: 20000 };

/**
 * Sigue la posición del visitante mientras `activo` sea true.
 *
 * estado: 'inactivo' | 'buscando' | 'activo' | 'precision-baja' | 'sin-senal'
 *       | 'sin-permiso' | 'no-disponible' | 'error'
 * posicion: { lat, lng, precision, tiempo } suavizada, o null.
 */
export default function useGeolocalizacion(activo: boolean, reintento = 0) {
  const [estado, setEstado] = useState<string>('inactivo');
  const [posicion, setPosicion] = useState<GPSPosition | null>(null);

  useEffect(() => {
    guardarPosicion(null);
    if (!activo) {
      setEstado('inactivo');
      setPosicion(null);
      return undefined;
    }
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setEstado('no-disponible');
      return undefined;
    }

    // Una lectura que llega después de detener no debe reactivar nada.
    // Esa carrera era la causa del error reportado en las pruebas de usabilidad.
    let vigente = true;
    const filtro = crearFiltroPosicion(CONFIG_GEO);
    setEstado('buscando');

    const idSeguimiento = navigator.geolocation.watchPosition(
      ({ coords, timestamp }) => {
        if (!vigente) return;
        const resultado = filtro.agregar({
          lat: coords.latitude,
          lng: coords.longitude,
          precision: coords.accuracy,
          tiempo: timestamp,
        });
        if (resultado.estado === 'ok') {
          guardarPosicion(resultado.posicion);
          setPosicion(resultado.posicion);
          setEstado('activo');
        } else if (resultado.estado === 'precision-baja') {
          setEstado('precision-baja');
        }
      },
      (error) => {
        if (!vigente) return;
        if (error.code === error.PERMISSION_DENIED) setEstado('sin-permiso');
        else if (error.code === error.TIMEOUT) setEstado('sin-senal');
        else setEstado('error');
      },
      OPCIONES_GPS,
    );

    return () => {
      vigente = false;
      guardarPosicion(null);
      navigator.geolocation.clearWatch(idSeguimiento);
    };
  }, [activo, reintento]);

  return { estado, posicion };
}
