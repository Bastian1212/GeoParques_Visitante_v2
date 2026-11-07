/* eslint-disable react/prop-types -- las props se documentan con JSDoc; el proyecto no depende de prop-types. */
import { forwardRef, type HTMLAttributes, type ElementType } from 'react';
interface Props extends HTMLAttributes<HTMLElement> { tono?: 'oscuro' | 'claro'; forma?: 'capsula' | 'tarjeta'; as?: ElementType }

// `vidrio-oscuro` / `vidrio-claro` viven en scss/style.scss porque necesitan @supports para
// caer a un fondo sólido donde no hay backdrop-filter.
const TONOS = {
  oscuro: 'vidrio-oscuro border border-white/20 text-white shadow-vidrio',
  claro: 'vidrio-claro border border-white/70 text-tinta shadow-flotante',
};

const FORMAS = {
  capsula: 'rounded-full',
  tarjeta: 'rounded-3xl',
};

/**
 * Contenedor flotante de vidrio esmerilado para controles sobre el mapa o sobre fotos.
 *
 * @param {object} props
 * @param {'oscuro'|'claro'} [props.tono='oscuro'] Oscuro lleva texto blanco; claro, texto tinta.
 * @param {'capsula'|'tarjeta'} [props.forma='capsula'] capsula = bordes completamente redondos,
 *   tarjeta = radio de 24 px.
 * @param {import('react').ElementType} [props.as='div'] Elemento a renderizar (p. ej. 'ul', 'nav').
 * @param {string} [props.className] Clases extra (tamaño, padding, layout interno).
 * @param {import('react').ReactNode} [props.children]
 */
const CapsulaVidrio = forwardRef<HTMLElement, Props>(function CapsulaVidrio(
  { tono = 'oscuro', forma = 'capsula', as: Elemento = 'div', className = '', children, ...resto },
  ref,
) {
  if (!Object.prototype.hasOwnProperty.call(TONOS, tono) || !Object.prototype.hasOwnProperty.call(FORMAS, forma)) {
    throw new Error(`CapsulaVidrio: combinación no válida tono="${tono}" forma="${forma}".`);
  }

  return (
    <Elemento ref={ref} className={`${TONOS[tono]} ${FORMAS[forma]} ${className}`} {...resto}>
      {children}
    </Elemento>
  );
});

export default CapsulaVidrio;
