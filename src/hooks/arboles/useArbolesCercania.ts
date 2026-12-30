import { useEffect, useState } from 'react';
import type { ApiResponse, Tree } from '../../types';
import clientAxios from '../../config/ClienteAxios';
import { validarArboles } from '../../helpers/arboles/validarArboles';

const REINTENTO_MS = 15000;

/**
 * Todos los árboles del jardín, también los que no están habilitados en el mapa general: «Cerca de
 * mí» responde qué hay al lado del visitante. Se piden una sola vez y solo al activar la función.
 * `arboles` es null mientras no lleguen; con `error`, quien lo usa sigue con los habilitados y aquí
 * se vuelve a intentar solo.
 */
export default function useArbolesCercania(activo: boolean) {
  const [arboles, setArboles] = useState<Tree[] | null>(null);
  const [error, setError] = useState(false);
  const pendiente = activo && !arboles;

  useEffect(() => {
    if (!pendiente) return undefined;
    const controlador = new AbortController();
    let espera = 0;
    async function pedir() {
      try {
        const { data } = await clientAxios.get<ApiResponse<Tree[]>>('/arboles', { signal: controlador.signal, timeout: 10000 });
        if (data.status === false) throw new Error('invalid-trees');
        const todos = validarArboles(data.data);
        if (controlador.signal.aborted) return;
        setArboles(todos);
        setError(false);
      } catch {
        if (controlador.signal.aborted) return;
        setError(true);
        espera = window.setTimeout(() => { void pedir(); }, REINTENTO_MS);
      }
    }
    void pedir();
    return () => { controlador.abort(); window.clearTimeout(espera); };
  }, [pendiente]);

  return { arboles, error };
}
