import { useLayoutEffect, useRef, type ElementType, type HTMLAttributes } from 'react';

interface Props extends HTMLAttributes<HTMLElement> {
  as?: 'div' | 'section' | 'header' | 'article' | 'li' | 'footer';
  demora?: number;
}

/** Más allá de este índice los hijos entran juntos: la cascada nunca tarda más de ~0,5 s. */
const MAX_ESCALONES = 7;

/**
 * Entrada única de contenido editorial; sin JavaScript o con movimiento reducido permanece visible.
 * Los descendientes marcados con `data-escalon` entran en cascada después de la sección.
 */
export default function Revelar({ as = 'div', demora = 0, className = '', children, ...atributos }: Props) {
  const elemento = useRef<HTMLElement | null>(null);
  const Etiqueta: ElementType = as;

  useLayoutEffect(() => {
    const nodo = elemento.current;
    const preferencia = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (!nodo || !nodo.animate || preferencia.matches || !window.IntersectionObserver) return;
    let revelado = false;
    let observador: IntersectionObserver | undefined;
    const animaciones: Animation[] = [];
    const cancelar = () => { for (const animacion of animaciones) animacion.cancel(); };

    function mostrar(conMovimiento: boolean) {
      if (!nodo || revelado) return;
      revelado = true;
      observador?.disconnect();
      nodo.dataset.revelar = 'visible';
      if (!conMovimiento || preferencia.matches || document.documentElement.dataset.interaccion === 'teclado') return;
      const estilo = getComputedStyle(nodo);
      const duracion = parseFloat(estilo.getPropertyValue('--mov-duracion-revelar')) || 560;
      const distancia = estilo.getPropertyValue('--mov-distancia-revelar').trim() || '28px';
      const escalon = parseFloat(estilo.getPropertyValue('--mov-escalon')) || 60;
      const easing = estilo.getPropertyValue('--mov-curva-salida').trim() || 'cubic-bezier(0.23, 1, 0.32, 1)';
      const retraso = Number.isFinite(demora) ? Math.min(200, Math.max(0, demora)) : 0;
      animaciones.push(nodo.animate([
        { opacity: 0, transform: `translateY(${distancia})` },
        { opacity: 1, transform: 'none' },
      ], { duration: duracion, delay: retraso, easing, fill: 'backwards' }));
      // `transform` y no `translate`: así no pisa el translate del hover de .mov-tarjeta.
      nodo.querySelectorAll<HTMLElement>('[data-escalon]').forEach((hijo, indice) => {
        animaciones.push(hijo.animate([
          { opacity: 0, transform: 'translateY(16px)' },
          { opacity: 1, transform: 'none' },
        ], { duration: duracion, delay: retraso + escalon * (2 + Math.min(indice, MAX_ESCALONES)), easing, fill: 'backwards' }));
      });
    }

    const alEnfocar = ({ target }: FocusEvent) => {
      // Un toque también enfoca: si ahí se cortara la entrada, el botón saltaría bajo el dedo y el
      // toque se perdería. Solo se corta para quien navega con teclado.
      if (revelado && target instanceof Element && !target.matches(':focus-visible')) return;
      cancelar();
      mostrar(false);
    };
    const alCambiarPreferencia = () => {
      if (preferencia.matches) { cancelar(); mostrar(false); }
    };
    const posicion = nodo.getBoundingClientRect();
    if (posicion.top < window.innerHeight && posicion.bottom > 0) mostrar(true);
    else {
      nodo.dataset.revelar = 'pendiente';
      // El margen inferior negativo hace que entre cuando ya está a la vista y no justo en el
      // borde de la pantalla, donde la animación pasaba casi sin verse.
      observador = new IntersectionObserver((entradas) => {
        if (entradas.some(entrada => entrada.isIntersecting)) mostrar(true);
      }, { rootMargin: '0px 0px -8% 0px', threshold: 0 });
      observador.observe(nodo);
    }
    nodo.addEventListener('focusin', alEnfocar);
    preferencia.addEventListener('change', alCambiarPreferencia);
    return () => {
      observador?.disconnect();
      cancelar();
      nodo.dataset.revelar = 'visible';
      nodo.removeEventListener('focusin', alEnfocar);
      preferencia.removeEventListener('change', alCambiarPreferencia);
    };
  }, [demora]);

  return <Etiqueta ref={(nodo: HTMLElement | null) => { elemento.current = nodo; }} data-revelar="visible" className={`mov-revelar ${className}`} {...atributos}>{children}</Etiqueta>;
}
