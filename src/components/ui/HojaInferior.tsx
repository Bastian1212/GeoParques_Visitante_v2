import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
interface Props { abierta: boolean; onCerrar: () => void; titulo: ReactNode; etiquetaCerrar: string; modal?: boolean; className?: string; tituloClassName?: string; veloClassName?: string; children?: ReactNode }
const hojasAbiertas: symbol[] = [];
let modalesAbiertos = 0;
let overflowAnterior = '';
import { createPortal } from 'react-dom';
import Boton from './Boton.tsx';
import { X } from './iconos.ts';
import useArrastreHoja from './useArrastreHoja.ts';

const ENFOCABLES = [
  'a[href]',
  'area[href]',
  'button:not([disabled])',
  'input:not([disabled]):not([type="hidden"])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  'iframe',
  '[contenteditable="true"]',
  '[tabindex]:not([tabindex="-1"])',
].join(',');

function encerrarFoco(evento: KeyboardEvent, panel: HTMLDivElement | null, modal: boolean, id: symbol) {
  if (!modal || evento.key !== 'Tab' || hojasAbiertas.at(-1) !== id || !panel) return;
  const enfocables = [...panel.querySelectorAll<HTMLElement>(ENFOCABLES)].filter(elemento => !elemento.matches(':disabled') && elemento.getClientRects().length > 0);
  if (!enfocables.length) { evento.preventDefault(); panel.focus(); return; }
  const primero = enfocables[0];
  const ultimo = enfocables[enfocables.length - 1];
  const actual = document.activeElement;
  if (!enfocables.some(elemento => elemento === actual)) {
    evento.preventDefault();
    (evento.shiftKey ? ultimo : primero).focus();
  } else if (evento.shiftKey && actual === primero) {
    evento.preventDefault(); ultimo.focus();
  } else if (!evento.shiftKey && actual === ultimo) {
    evento.preventDefault(); primero.focus();
  }
}

/**
 * Hoja que sube desde el borde inferior (fichas, filtros, detalle de un hito).
 *
 * Accesibilidad: role="dialog" nombrado por su título; al abrir mueve el foco a la hoja, Escape y
 * el botón cerrar llaman a `onCerrar`, y al cerrarse el foco vuelve al elemento que la abrió.
 * En modo modal además muestra el velo oscuro, encierra el foco con Tab y cierra al tocar el velo.
 * Se puede bajar con el dedo desde el tirador o la cabecera para cerrarla.
 * La animación de entrada solo corre si el usuario no pidió movimiento reducido.
 * Se renderiza en un portal sobre <body> para no quedar atrapada en el contexto de apilamiento
 * del mapa.
 *
 * @param {object} props
 * @param {boolean} props.abierta Monta la hoja cuando es true; con false no renderiza nada.
 * @param {() => void} props.onCerrar Se llama con Escape, con el botón cerrar, al tocar el velo o al
 *   bajar la hoja con el dedo. Si no la cierra, la hoja vuelve a su lugar.
 * @param {import('react').ReactNode} props.titulo Título visible; también es el nombre accesible.
 * @param {string} props.etiquetaCerrar Nombre accesible (ya traducido) del botón cerrar.
 * @param {boolean} [props.modal=true] Con velo oscuro, aria-modal y foco encerrado. En false la hoja
 *   no bloquea lo que hay detrás (útil sobre el mapa).
 * @param {string} [props.className] Clases extra del panel (p. ej. otra altura máxima).
 * @param {string} [props.tituloClassName] Reemplaza el estilo del título (tipografía y tamaño).
 * @param {import('react').ReactNode} [props.children] Contenido de la hoja.
 */
export default function HojaInferior({
  abierta,
  onCerrar,
  titulo,
  etiquetaCerrar,
  modal = true,
  className = '',
  tituloClassName = 'pt-2 font-display text-2xl font-bold leading-tight font-stretch-75%',
  veloClassName = 'bg-[rgba(8,18,13,0.45)]',
  children,
}: Props) {
  const idTitulo = useId();
  const panelRef = useRef<HTMLDivElement>(null);
  const veloRef = useRef<HTMLDivElement>(null);
  const arrastre = useArrastreHoja(panelRef, veloRef, onCerrar);
  const identificador = useRef(Symbol('hoja'));
  const [nivel, setNivel] = useState(0);

  // Depende solo de `abierta`: si dependiera de `onCerrar` (que suele ser una función nueva en cada
  // render) el foco saltaría de vuelta a la hoja con cada actualización del padre.
  useEffect(() => {
    if (!abierta) return undefined;
    const id = identificador.current;
    hojasAbiertas.push(id);
    setNivel(hojasAbiertas.length - 1);
    if (modal && modalesAbiertos++ === 0) { overflowAnterior = document.body.style.overflow; document.body.style.overflow = 'hidden'; }
    const enfocadoAntes = document.activeElement;
    panelRef.current?.focus({ preventScroll: true });
    return () => {
      const eraSuperior = hojasAbiertas.at(-1) === id;
      const indice = hojasAbiertas.indexOf(id);
      if (indice >= 0) hojasAbiertas.splice(indice, 1);
      if (modal && --modalesAbiertos === 0) document.body.style.overflow = overflowAnterior;
      if (eraSuperior && enfocadoAntes instanceof HTMLElement && enfocadoAntes.isConnected) {
        enfocadoAntes.focus({ preventScroll: true });
      }
    };
  }, [abierta, modal]);

  // Escape se escucha en el documento: en modo no modal el foco puede estar fuera de la hoja.
  useEffect(() => {
    if (!abierta) return undefined;
    function alPresionarTecla(evento: KeyboardEvent) {
      if (evento.key === 'Escape' && hojasAbiertas.at(-1) === identificador.current) { evento.preventDefault(); onCerrar(); }
      else encerrarFoco(evento, panelRef.current, modal, identificador.current);
    }
    document.addEventListener('keydown', alPresionarTecla);
    return () => document.removeEventListener('keydown', alPresionarTecla);
  }, [abierta, onCerrar, modal]);

  if (!abierta) return null;
  if (!etiquetaCerrar) {
    throw new Error('HojaInferior: falta `etiquetaCerrar`, el nombre accesible del botón cerrar.');
  }


  return createPortal(
    <>
      {modal && (
        <div
          ref={veloRef}
          aria-hidden="true"
          style={{ zIndex: 1200 + nivel * 100 }}
          className={`mov-velo fixed inset-0 z-1200 motion-safe:animate-velo-aparecer ${veloClassName}`}
          onClick={onCerrar}
        />
      )}
      <div
        style={{ zIndex: 1201 + nivel * 100 }}
        ref={panelRef}
        role="dialog"
        aria-modal={modal ? 'true' : undefined}
        aria-labelledby={idTitulo}
        tabIndex={-1}
        className={'mov-hoja fixed inset-x-0 bottom-0 z-1200 flex max-h-[85vh] flex-col rounded-t-3xl bg-white text-tinta '
          + 'shadow-flotante focus:outline-hidden motion-safe:animate-hoja-subir ' + className}
      >
        {/* El tirador se ve delgado, pero se toma desde un área más grande (el ::before). */}
        <div aria-hidden="true" data-tirador {...arrastre} className="relative mx-auto mt-2.5 h-1.5 w-10 shrink-0 cursor-grab touch-none rounded-full bg-borde before:absolute before:-inset-x-10 before:-inset-y-3 active:cursor-grabbing" />
        <div {...arrastre} className="flex shrink-0 touch-none items-start justify-between gap-3 px-5 pt-3">
          <h2 id={idTitulo} className={tituloClassName}>
            {titulo}
          </h2>
          <Boton variante="secundario" soloIcono icono={X} aria-label={etiquetaCerrar} onClick={onCerrar} />
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto px-5 pb-[calc(20px+env(safe-area-inset-bottom))] pt-3">
          {children}
        </div>
      </div>
    </>,
    document.body,
  );
}
