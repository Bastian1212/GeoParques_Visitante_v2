import { useEffect, useState } from 'react';
import clienteAxiosBackVisitante from '../../config/clienteAxiosBackVisitante';
import { normalizarContenido } from './contenidoInicio';
import type { ContenidoInicio } from './contenidoInicio';

interface EstadoContenido {
  contenido: ContenidoInicio | null;
  cargando: boolean;
  error: boolean;
}

// Portada y tarjetas comparten el contrato { data: [contenido] } del back visitante.
// Con `ruta` null no se pide nada.
export default function useContenidoInicio(ruta: string | null, idioma: string) {
  const [estado, setEstado] = useState<EstadoContenido>({ contenido: null, cargando: ruta !== null, error: false });
  const [intento, setIntento] = useState(0);

  useEffect(() => {
    if (ruta === null || (idioma !== 'es' && idioma !== 'en')) return undefined;
    const controlador = new AbortController();
    setEstado({ contenido: null, cargando: true, error: false });
    clienteAxiosBackVisitante.get<{ data?: unknown }>(`${ruta}${idioma}`, { signal: controlador.signal })
      .then(({ data }) => {
        if (controlador.signal.aborted) return;
        const contenido = normalizarContenido(data.data);
        setEstado({ contenido, cargando: false, error: !contenido });
      })
      .catch(() => {
        if (!controlador.signal.aborted) {
          setEstado({ contenido: null, cargando: false, error: true });
        }
      });
    return () => controlador.abort();
  }, [ruta, idioma, intento]);

  return { ...estado, reintentar: () => setIntento((actual) => actual + 1) };
}
