import { useLayoutEffect, type RefObject } from 'react';

/** Parte de la tarjeta que debe estar en pantalla para que se abra: con menos, en teléfono lo taparía la barra. */
const A_LA_VISTA = 0.45;
/** Las que entran juntas se abren una tras otra, sin que la última se haga esperar. */
const ESCALON_MS = 80;
const MAX_ESCALONES = 4;

/**
 * Al bajar, la foto de cada tarjeta del mosaico se abre en círculo desde su alfiler. Si la tarjeta vuelve
 * a quedar bajo la pantalla se cierra, para abrirse otra vez. Sin JavaScript o con movimiento reducido
 * las fotos están siempre a la vista. `lista` avisa que cambiaron las tarjetas.
 */
export default function useFotosAlBajar(mosaico: RefObject<HTMLElement | null>, lista: unknown) {
  useLayoutEffect(() => {
    const raiz = mosaico.current;
    if (!raiz || !raiz.classList.contains('mz') || !window.IntersectionObserver) return;
    const quietud = window.matchMedia('(prefers-reduced-motion: reduce)');
    const cierre = new AbortController();

    function abrir(tarjeta: Element, demora: number) {
      if (tarjeta.hasAttribute('data-abierta')) return;
      const foto = tarjeta.querySelector('.mz-foto');
      // Se abre cuando la foto ya llegó: con mala señal se vería un círculo vacío.
      if (foto instanceof HTMLImageElement && !foto.complete) {
        if (tarjeta.hasAttribute('data-espera')) return;
        tarjeta.setAttribute('data-espera', '');
        const seguir = () => {
          if (!tarjeta.hasAttribute('data-espera')) return;
          tarjeta.removeAttribute('data-espera');
          abrir(tarjeta, 0);
        };
        for (const evento of ['load', 'error']) foto.addEventListener(evento, seguir, { once: true, signal: cierre.signal });
        return;
      }
      tarjeta.setAttribute('data-abierta', '');
      if (!foto?.animate || quietud.matches || document.documentElement.dataset.interaccion === 'teclado') return;
      const desde = 'at calc(100% - 30px) 30px';
      foto.animate([
        { opacity: 1, clipPath: `circle(0% ${desde})`, scale: 1.16 },
        { opacity: 1, clipPath: `circle(145% ${desde})`, scale: 1 },
      ], { duration: 900, delay: demora, easing: 'cubic-bezier(0.3, 0.7, 0.2, 1)', fill: 'backwards' });
    }

    const observador = new IntersectionObserver((entradas) => {
      let turno = 0;
      for (const { target, isIntersecting, intersectionRatio, boundingClientRect } of entradas) {
        const pasada = !isIntersecting && boundingClientRect.top < 0;
        if (intersectionRatio >= A_LA_VISTA || pasada) {
          if (!target.hasAttribute('data-abierta')) abrir(target, pasada ? 0 : Math.min(turno++, MAX_ESCALONES) * ESCALON_MS);
        } else if (!isIntersecting) {
          target.removeAttribute('data-abierta');
          target.removeAttribute('data-espera');
        }
      }
    }, { threshold: [0, A_LA_VISTA] });
    for (const tarjeta of raiz.children) observador.observe(tarjeta);
    raiz.setAttribute('data-anima', '');
    return () => {
      observador.disconnect();
      cierre.abort();
      for (const tarjeta of raiz.children) tarjeta.removeAttribute('data-espera');
      raiz.removeAttribute('data-anima');
    };
  }, [mosaico, lista]);
}
