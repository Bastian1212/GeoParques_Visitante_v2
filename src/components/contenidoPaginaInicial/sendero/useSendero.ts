import { useEffect, useLayoutEffect, useRef, type RefObject } from 'react';
import { iniciarSendero, type MotorSendero } from './motor.ts';
import type { FormaRuta } from './recorrido.ts';

/** Conecta el sendero animado con la página de Inicio y le dice qué ruta dibujar. */
export default function useSendero(raiz: RefObject<HTMLElement | null>, forma: FormaRuta | null): void {
  const motor = useRef<MotorSendero | null>(null);
  useLayoutEffect(() => {
    if (!raiz.current) return undefined;
    const iniciado = iniciarSendero(raiz.current);
    motor.current = iniciado;
    return () => { iniciado.destruir(); motor.current = null; };
  }, [raiz]);
  useEffect(() => { motor.current?.mostrarRuta(forma); }, [forma]);
}
