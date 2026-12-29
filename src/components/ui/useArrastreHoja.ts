import { useRef, type PointerEvent, type RefObject } from 'react';
import { debeCerrar } from './arrastre.ts';

const DURACION_MS = 220;
const sinMovimiento = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * Bajar una hoja con el dedo para cerrarla. Los manejadores van en su cabecera (que necesita
 * `touch-none`), no en el contenido, para no pelear con su desplazamiento. Con mouse solo se toma
 * desde el tirador (`data-tirador`), para que el título se pueda seleccionar.
 *
 * Mueve la hoja con `transform`, sin renders: `translate` ya lo usan la entrada y el centrado.
 */
export default function useArrastreHoja(panel: RefObject<HTMLElement | null>, velo: RefObject<HTMLElement | null>, onCerrar: () => void) {
  const gesto = useRef<{ id: number; inicio: number; y: number; momento: number; velocidad: number } | null>(null);
  const cerrando = useRef(false);

  function mover(bajado: number, conTransicion: boolean) {
    const hoja = panel.current;
    if (!hoja) return;
    const transicion = conTransicion && !sinMovimiento() ? `${DURACION_MS}ms var(--mov-curva-salida)` : '';
    hoja.style.transition = transicion && `transform ${transicion}`;
    hoja.style.transform = bajado > 0 ? `translateY(${bajado}px)` : '';
    if (!velo.current) return;
    velo.current.style.transition = transicion && `opacity ${transicion}`;
    velo.current.style.opacity = bajado > 0 ? String(Math.max(0, 1 - bajado / hoja.offsetHeight)) : '';
  }

  function onPointerDown(evento: PointerEvent<HTMLElement>) {
    const hoja = panel.current;
    if (!hoja || gesto.current || cerrando.current || evento.button !== 0) return;
    if (evento.pointerType === 'mouse' && !('tirador' in evento.currentTarget.dataset)) return;
    if (evento.target instanceof Element && evento.target.closest('button, a')) return;
    // En computador algunas hojas son un panel lateral de alto completo: esas no se bajan.
    const { top, bottom } = hoja.getBoundingClientRect();
    if (top < 24 && bottom > window.innerHeight - 24) return;
    evento.currentTarget.setPointerCapture(evento.pointerId);
    gesto.current = { id: evento.pointerId, inicio: evento.clientY, y: evento.clientY, momento: evento.timeStamp, velocidad: 0 };
  }

  function onPointerMove(evento: PointerEvent<HTMLElement>) {
    const actual = gesto.current;
    if (!actual || actual.id !== evento.pointerId) return;
    const lapso = evento.timeStamp - actual.momento;
    if (lapso > 0) actual.velocidad = (evento.clientY - actual.y) / lapso;
    actual.y = evento.clientY;
    actual.momento = evento.timeStamp;
    mover(evento.clientY - actual.inicio, false);
  }

  function onPointerUp(evento: PointerEvent<HTMLElement>) {
    const actual = gesto.current;
    const hoja = panel.current;
    if (!actual || actual.id !== evento.pointerId) return;
    gesto.current = null;
    if (!hoja) return;
    // Si el dedo se quedó quieto antes de soltar, ya no es un gesto rápido.
    const velocidad = evento.timeStamp - actual.momento > 80 ? 0 : actual.velocidad;
    if (!debeCerrar(evento.clientY - actual.inicio, hoja.offsetHeight, velocidad)) { mover(0, true); return; }
    cerrando.current = true;
    mover(window.innerHeight - hoja.getBoundingClientRect().top + evento.clientY - actual.inicio, true);
    window.setTimeout(() => {
      if (panel.current === hoja) onCerrar();
      // Quien usa la hoja puede negarse a cerrar (un envío en curso): entonces vuelve a su lugar.
      window.setTimeout(() => {
        cerrando.current = false;
        if (panel.current === hoja) mover(0, true);
      }, 60);
    }, sinMovimiento() ? 0 : DURACION_MS);
  }

  function onPointerCancel(evento: PointerEvent<HTMLElement>) {
    if (gesto.current?.id !== evento.pointerId) return;
    gesto.current = null;
    mover(0, true);
  }

  return { onPointerDown, onPointerMove, onPointerUp, onPointerCancel };
}
