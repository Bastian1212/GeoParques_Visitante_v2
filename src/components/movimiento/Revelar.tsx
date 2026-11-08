import { useLayoutEffect, useRef, type ElementType, type HTMLAttributes } from 'react';

interface Props extends HTMLAttributes<HTMLElement> {
  as?: 'div' | 'section' | 'header' | 'article' | 'li' | 'footer';
  demora?: number;
}

/** Entrada única de contenido editorial; sin JavaScript o con movimiento reducido permanece visible. */
export default function Revelar({ as = 'div', demora = 0, className = '', children, ...atributos }: Props) {
  const elemento = useRef<HTMLElement | null>(null);
  const Etiqueta: ElementType = as;

  useLayoutEffect(() => {
    const nodo = elemento.current;
    const preferencia = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (!nodo || !nodo.animate || preferencia.matches || !window.IntersectionObserver) return;
    let revelado = false;
    let observador: IntersectionObserver | undefined;
    let animacion: Animation | undefined;

    function mostrar(conMovimiento: boolean) {
      if (!nodo || revelado) return;
      revelado = true;
      observador?.disconnect();
      nodo.dataset.revelar = 'visible';
      if (!conMovimiento || preferencia.matches || document.documentElement.dataset.interaccion === 'teclado') return;
      const estilo = getComputedStyle(nodo);
      animacion = nodo.animate([
        { opacity: 0, transform: 'translateY(12px)' },
        { opacity: 1, transform: 'none' },
      ], {
        duration: parseFloat(estilo.getPropertyValue('--mov-duracion-ui')) || 240,
        delay: Number.isFinite(demora) ? Math.min(200, Math.max(0, demora)) : 0,
        easing: estilo.getPropertyValue('--mov-curva-salida').trim() || 'cubic-bezier(0.23, 1, 0.32, 1)',
        fill: 'backwards',
      });
    }

    const alEnfocar = () => { animacion?.cancel(); mostrar(false); };
    const alCambiarPreferencia = () => {
      if (preferencia.matches) { animacion?.cancel(); mostrar(false); }
    };
    const posicion = nodo.getBoundingClientRect();
    if (posicion.top < window.innerHeight && posicion.bottom > 0) mostrar(true);
    else {
      nodo.dataset.revelar = 'pendiente';
      observador = new IntersectionObserver((entradas) => {
        if (entradas.some(entrada => entrada.isIntersecting)) mostrar(true);
      }, { threshold: 0.08 });
      observador.observe(nodo);
    }
    nodo.addEventListener('focusin', alEnfocar);
    preferencia.addEventListener('change', alCambiarPreferencia);
    return () => {
      observador?.disconnect();
      animacion?.cancel();
      nodo.dataset.revelar = 'visible';
      nodo.removeEventListener('focusin', alEnfocar);
      preferencia.removeEventListener('change', alCambiarPreferencia);
    };
  }, [demora]);

  return <Etiqueta ref={(nodo: HTMLElement | null) => { elemento.current = nodo; }} data-revelar="visible" className={`mov-revelar ${className}`} {...atributos}>{children}</Etiqueta>;
}
