import { useRef, useState, type MouseEvent, type PointerEvent, type RefObject } from 'react';
import { quedaArriba } from './arrastre.ts';

/** Menos que esto es un toque, no un arrastre: el botón que esté debajo sigue funcionando. */
const HOLGURA_PX = 8;

/**
 * Hoja con dos alturas, asomada o arriba, que se mueve arrastrándola. Los manejadores van en las partes
 * que no se desplazan (con `touch-none`); la lista de adentro usa su propio scroll.
 *
 * No es un scroll sobre el mapa: para dejar pasar los toques al mapa tendría que llevar
 * `pointer-events: none`, y así Safari en iPhone no lo desplaza.
 * @param recorrido Cuánto sube la hoja, en px.
 */
export default function useHojaExtensible(hoja: RefObject<HTMLElement | null>, recorrido: () => number) {
  const [arriba, setArriba] = useState(false);
  const gesto = useRef<{ id: number; inicio: number; y: number; momento: number; velocidad: number; movido: boolean } | null>(null);
  const recienMovida = useRef(false);

  const lugar = (y: number, tope: number) => Math.min(tope, Math.max(0, y));

  function onPointerDown(evento: PointerEvent<HTMLElement>) {
    recienMovida.current = false;
    if (gesto.current || evento.button !== 0) return;
    gesto.current = { id: evento.pointerId, inicio: evento.clientY, y: evento.clientY, momento: evento.timeStamp, velocidad: 0, movido: false };
  }

  function onPointerMove(evento: PointerEvent<HTMLElement>) {
    const actual = gesto.current;
    const nodo = hoja.current;
    if (!actual || !nodo || actual.id !== evento.pointerId) return;
    const delta = evento.clientY - actual.inicio;
    if (!actual.movido) {
      if (Math.abs(delta) < HOLGURA_PX) return;
      actual.movido = true;
      evento.currentTarget.setPointerCapture(evento.pointerId);
      nodo.style.transition = 'none';
    }
    const lapso = evento.timeStamp - actual.momento;
    if (lapso > 0) actual.velocidad = (evento.clientY - actual.y) / lapso;
    actual.y = evento.clientY;
    actual.momento = evento.timeStamp;
    const tope = recorrido();
    nodo.style.transform = `translateY(${lugar((arriba ? 0 : tope) + delta, tope)}px)`;
  }

  function soltar(evento: PointerEvent<HTMLElement>, cancelado: boolean) {
    const actual = gesto.current;
    const nodo = hoja.current;
    if (!actual || actual.id !== evento.pointerId) return;
    gesto.current = null;
    if (!actual.movido || !nodo) return;
    recienMovida.current = true;
    const tope = recorrido();
    // Si el dedo se quedó quieto antes de soltar, ya no es un gesto rápido.
    const velocidad = evento.timeStamp - actual.momento > 80 ? 0 : actual.velocidad;
    const destino = cancelado ? arriba : quedaArriba(lugar((arriba ? 0 : tope) + actual.y - actual.inicio, tope), tope, velocidad, arriba);
    nodo.style.transition = '';
    nodo.style.transform = `translateY(${destino ? 0 : tope}px)`;
    setArriba(destino);
  }

  return {
    arriba,
    alternar: () => setArriba((actual) => !actual),
    arrastre: {
      onPointerDown,
      onPointerMove,
      onPointerUp: (evento: PointerEvent<HTMLElement>) => soltar(evento, false),
      onPointerCancel: (evento: PointerEvent<HTMLElement>) => soltar(evento, true),
      // Arrastrar desde un botón no lo aprieta.
      onClickCapture: (evento: MouseEvent<HTMLElement>) => {
        if (!recienMovida.current) return;
        recienMovida.current = false;
        evento.preventDefault();
        evento.stopPropagation();
      },
    },
  };
}
