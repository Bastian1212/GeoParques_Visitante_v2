import { useEffect, useRef } from 'react';

interface PropsBoton {
  /** Nombre visible del rango («Reino»): es el propio botón. */
  etiqueta: string;
  /** Nombre accesible, p. ej. «¿Qué es el reino?»; contiene la palabra visible. */
  pregunta: string;
  abierta: boolean;
  onCambiar: (abierta: boolean) => void;
  /** id de la `ExplicacionRango` que controla este botón. */
  idExplicacion: string;
  /** «etiqueta»: nombre del rango, en gris. «valor»: el grupo de esta especie, en el color del texto. */
  tono?: 'etiqueta' | 'valor';
  className?: string;
}

/**
 * El nombre del rango es un botón que despliega su explicación (patrón toggletip de Inclusive
 * Components): solo un subrayado punteado indica que se puede tocar, sin íconos ni cajas.
 * Se abre al tocar o con Enter/Espacio y se cierra con Escape, al tocar fuera o con el mismo
 * botón. Solo una abierta a la vez: el estado lo lleva quien la usa.
 */
export default function AyudaRango({ etiqueta, pregunta, abierta, onCambiar, idExplicacion, tono = 'etiqueta', className = '' }: PropsBoton) {
  const colorCerrada = tono === 'valor' ? 'text-tinta decoration-tinta-suave/40 hover:text-bosque-900' : 'text-tinta-suave decoration-tinta-suave/40 hover:text-bosque-900';
  const boton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!abierta) return undefined;
    // En captura sobre window: así Escape cierra solo la explicación y no llega a la hoja de la
    // ficha, que también se cierra con Escape.
    function alTeclear(evento: KeyboardEvent) {
      if (evento.key !== 'Escape') return;
      evento.stopPropagation();
      onCambiar(false);
      boton.current?.focus();
    }
    // Tocar otro nombre no la cierra aquí: si se cerrara en pointerdown, el contenido subiría y el
    // clic caería en otro lugar. Ese botón abre la suya y, como hay una sola abierta, esta se cierra.
    function alTocarFuera(evento: PointerEvent) {
      const objetivo = evento.target as Element;
      const explicacion = document.getElementById(idExplicacion);
      if (boton.current?.contains(objetivo) || explicacion?.contains(objetivo) || objetivo.closest?.('[data-ayuda-rango]')) return;
      onCambiar(false);
    }
    window.addEventListener('keydown', alTeclear, true);
    document.addEventListener('pointerdown', alTocarFuera);
    return () => {
      window.removeEventListener('keydown', alTeclear, true);
      document.removeEventListener('pointerdown', alTocarFuera);
    };
  }, [abierta, onCambiar, idExplicacion]);

  return (
    <button
      ref={boton} type="button" data-ayuda-rango="" aria-label={pregunta} aria-expanded={abierta} aria-controls={idExplicacion}
      onClick={() => onCambiar(!abierta)}
      // El ::after amplía el área táctil hacia arriba y abajo sin cambiar el diseño.
      className={'mov-control relative rounded-sm text-left underline decoration-dotted decoration-1 underline-offset-4 '
        + 'after:absolute after:-inset-x-1 after:-inset-y-2.5 after:content-[""] focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bosque-700 '
        + (abierta ? 'text-bosque-900 decoration-bosque-700 ' : `${colorCerrada} `) + className}
    >
      {etiqueta}
    </button>
  );
}

/**
 * Explicación de un rango, en línea bajo su fila (empuja las siguientes en vez de taparlas).
 * Es un <dd> extra del mismo término y una región `status`: el lector de pantalla la anuncia al
 * abrirse. Ocupa las columnas de la fila (`col-span-full`).
 */
export function ExplicacionRango({ id, pregunta, texto, abierta }: { id: string; pregunta: string; texto: string; abierta: boolean }) {
  const caja = useRef<HTMLSpanElement>(null);
  // Si se abre cerca del final, la trae a la vista. El margen inferior deja libre el botón fijo
  // «Ver en el mapa» / «Ir a este árbol» de la ficha.
  useEffect(() => {
    if (abierta) caja.current?.scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  }, [abierta]);
  return (
    <dd id={id} role="status" className="col-span-full">
      {abierta && (
        <span ref={caja} className="mt-2 mb-1 block scroll-mb-28 rounded-2xl bg-bosque-900 p-4 text-sm not-italic leading-relaxed text-white motion-safe:animate-velo-aparecer">
          <span className="mb-1 block font-bold">{pregunta}</span>
          {texto}
        </span>
      )}
    </dd>
  );
}
