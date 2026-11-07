/* eslint-disable react/prop-types -- las props se documentan con JSDoc; el proyecto no depende de prop-types. */
import { createElement, type SVGProps } from 'react';
import type { TipoHito } from '../Iconos/svgPinHito';
interface Props { tipo: TipoHito; ancho?: number; etiqueta?: string; className?: string }
import {
  CIRCULO_PIN,
  CONTORNO_PIN,
  GLIFOS_HITO,
  TRAZO_GLIFO,
  VIEWBOX_PIN,
  colorDeHito,
} from '../Iconos/svgPinHito.ts';

/**
 * Pin de un hito como SVG en línea, para listas y leyendas. Usa la misma geometría que el marcador
 * del mapa (`crearIconoHito`), así que ambos se ven idénticos.
 *
 * @param {object} props
 * @param {'arbol'|'info'|'totem'|'mirador'} props.tipo
 * @param {number} [props.ancho=24] Ancho en px; el alto mantiene la proporción del pin (30:38).
 * @param {string} [props.etiqueta] Si se entrega, el pin deja de ser decorativo y se anuncia con
 *   este texto (role="img"). Por defecto queda oculto a lectores de pantalla, porque suele ir junto
 *   a un texto que ya nombra el hito.
 * @param {string} [props.className]
 */
export default function PinHito({ tipo, ancho = 24, etiqueta, className = '' }: Props) {
  const color = colorDeHito(tipo);
  const alto = (ancho * VIEWBOX_PIN.alto) / VIEWBOX_PIN.ancho;
  const accesibilidad: SVGProps<SVGSVGElement> = etiqueta
    ? { role: 'img', 'aria-label': etiqueta }
    : { 'aria-hidden': 'true', focusable: 'false' };

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={ancho}
      height={alto}
      viewBox={`0 0 ${VIEWBOX_PIN.ancho} ${VIEWBOX_PIN.alto}`}
      className={`shrink-0 ${className}`}
      {...accesibilidad}
    >
      <path d={CONTORNO_PIN} fill={color} stroke="#fff" strokeWidth={1} />
      <circle {...CIRCULO_PIN} fill="#fff" />
      {GLIFOS_HITO[tipo].map(({ forma, trazo, atributos }, indice) => createElement(forma, {
        key: indice,
        ...atributos,
        fill: color,
        ...(trazo ? { stroke: color, strokeWidth: TRAZO_GLIFO, strokeLinejoin: 'round' } : {}),
      }))}
    </svg>
  );
}
