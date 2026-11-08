import { useEffect, useLayoutEffect, useRef, type PropsWithChildren } from 'react';

export default function TransicionPagina({ ruta, children }: PropsWithChildren<{ ruta: string }>) {
  const pagina = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const teclado = () => { document.documentElement.dataset.interaccion = 'teclado'; };
    const puntero = () => { document.documentElement.dataset.interaccion = 'puntero'; };
    document.addEventListener('keydown', teclado, true);
    document.addEventListener('pointerdown', puntero, true);
    return () => {
      document.removeEventListener('keydown', teclado, true);
      document.removeEventListener('pointerdown', puntero, true);
    };
  }, []);

  useLayoutEffect(() => {
    const nodo = pagina.current;
    const preferencia = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (!nodo || !nodo.animate || preferencia.matches || document.documentElement.dataset.interaccion === 'teclado') return;
    const estilo = getComputedStyle(nodo);
    // Solo opacidad: un transform aquí cambiaría el anclaje del mapa y sus controles fixed.
    const animacion = nodo.animate([{ opacity: 0 }, { opacity: 1 }], {
      duration: parseFloat(estilo.getPropertyValue('--mov-duracion-pagina')) || 200,
      easing: estilo.getPropertyValue('--mov-curva-salida').trim() || 'cubic-bezier(0.23, 1, 0.32, 1)',
    });
    const actualizar = () => { if (preferencia.matches) animacion.cancel(); };
    preferencia.addEventListener('change', actualizar);
    return () => {
      preferencia.removeEventListener('change', actualizar);
      animacion.cancel();
    };
  }, [ruta]);

  return <div ref={pagina} data-animacion="pagina">{children}</div>;
}
