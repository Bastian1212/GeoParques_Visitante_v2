import type { ButtonHTMLAttributes, ElementType } from 'react';
interface Props extends ButtonHTMLAttributes<HTMLButtonElement> { activo: boolean; onCambio?: (activo: boolean) => void; icono?: ElementType }
/* eslint-disable react/prop-types -- las props se documentan con JSDoc; el proyecto no depende de prop-types. */

const BASE = 'mov-control inline-flex h-10 shrink-0 select-none items-center gap-2 rounded-full border px-4 text-sm font-bold '
  + 'transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-bosque-700 focus-visible:ring-offset-1';
const ACTIVO = 'border-transparent bg-white/[0.92] text-tinta shadow-suave';
// #5B6A61 sobre blanco da 5.7:1; el borde le da forma sin depender solo del color.
const INACTIVO = 'border-borde bg-white/50 text-[#5B6A61] hover:bg-white/70';

/**
 * Chip de filtro que se activa y desactiva (botón toggle, expone su estado con `aria-pressed`).
 * Es controlado: el estado vive en el componente padre.
 *
 * @param {object} props
 * @param {boolean} props.activo Estado actual del filtro.
 * @param {(siguiente: boolean) => void} [props.onCambio] Recibe el valor opuesto al actual al pulsarlo.
 * @param {import('react').ElementType} [props.icono] Componente de ícono a la izquierda (decorativo).
 * @param {string} [props.className] Clases extra.
 * @param {import('react').ReactNode} props.children Texto visible del chip (su nombre accesible).
 */
export default function Chip({ activo, onCambio, icono: Icono, className = '', children, onClick, ...resto }: Props) {
  function manejarClick(evento: React.MouseEvent<HTMLButtonElement>) {
    onClick?.(evento);
    onCambio?.(!activo);
  }

  return (
    <button
      type="button"
      aria-pressed={Boolean(activo)}
      className={`${BASE} ${activo ? ACTIVO : INACTIVO} ${className}`}
      onClick={manejarClick}
      {...resto}
    >
      {Icono && <Icono aria-hidden="true" focusable="false" size={18} strokeWidth={activo ? 2.5 : 2} />}
      {children}
    </button>
  );
}
