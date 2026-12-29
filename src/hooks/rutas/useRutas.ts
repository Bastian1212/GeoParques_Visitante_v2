import { useCallback, useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import clientAxios from '../../config/ClienteAxios';
import { fuenteSupabase, pedirSenderosSupabase } from '../../helpers/rutas/fuente.ts';
import { rutasNarradas, type RutaNarrada } from '../../helpers/rutas/ruta.ts';

export type EstadoCarga = 'cargando' | 'listo' | 'error';

// Los senderos se piden una sola vez por visita y se comparten entre la lista, el detalle e Inicio.
// Se guarda la respuesta cruda para volver a armar las rutas al cambiar de idioma sin otra petición.
let pedido: Promise<unknown> | null = null;
const supabase = fuenteSupabase(import.meta.env.VITE_SUPABASE_URL, import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY);

function pedirSenderos(): Promise<unknown> {
  if (!pedido) {
    pedido = supabase ? pedirSenderosSupabase(supabase) : clientAxios('/senderos').then(({ data }) => (data && typeof data === 'object' && 'data' in data ? data.data : data));
    // Si falla, el próximo intento vuelve a pedir en vez de quedarse con el error guardado.
    pedido.catch(() => { pedido = null; });
  }
  return pedido;
}

/** Rutas narradas válidas en el idioma actual. Las que no tienen trazado o paradas no aparecen. */
export default function useRutas(): { estado: EstadoCarga; rutas: RutaNarrada[]; reintentar: () => void } {
  const { i18n } = useTranslation();
  const [crudos, setCrudos] = useState<unknown>(null);
  const [estado, setEstado] = useState<EstadoCarga>('cargando');
  const [intento, setIntento] = useState(0);

  useEffect(() => {
    let vigente = true;
    setEstado('cargando');
    pedirSenderos().then(
      (datos) => { if (vigente) { setCrudos(datos); setEstado('listo'); } },
      () => { if (vigente) setEstado('error'); },
    );
    return () => { vigente = false; };
  }, [intento]);

  const rutas = useMemo(() => rutasNarradas(crudos, i18n.language), [crudos, i18n.language]);
  const reintentar = useCallback(() => setIntento((n) => n + 1), []);
  return { estado, rutas, reintentar };
}
