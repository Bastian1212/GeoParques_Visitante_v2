import { useCallback, useSyncExternalStore } from 'react';

/** true mientras se cumple la media query. */
export default function useConsulta(consulta: string): boolean {
  const suscribir = useCallback((avisar: () => void) => {
    const lista = window.matchMedia(consulta);
    lista.addEventListener('change', avisar);
    return () => lista.removeEventListener('change', avisar);
  }, [consulta]);
  return useSyncExternalStore(suscribir, () => window.matchMedia(consulta).matches, () => false);
}
