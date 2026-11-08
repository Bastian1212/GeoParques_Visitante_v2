/* eslint-disable react/prop-types -- las props se documentan con JSDoc; el proyecto no depende de prop-types. */
import { forwardRef, type ButtonHTMLAttributes, type ElementType } from 'react';
export interface BotonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
 variante?: 'primario' | 'secundario' | 'peligro-suave' | 'vidrio'; tamano?: 'md' | 'lg'; forma?: 'capsula' | 'redondeada'; as?: ElementType; icono?: ElementType; soloIcono?: boolean; to?: string; href?: string; target?: string; rel?: string;
}

const BASE = 'mov-control inline-flex shrink-0 select-none items-center justify-center gap-2 font-bold transition-colors '
  + 'focus-visible:outline-none focus-visible:ring-2 disabled:cursor-not-allowed disabled:opacity-50';

// Cada variante fija su anillo de foco: sobre fondos claros, bosque con separación blanca;
// sobre vidrio (fondos oscuros), blanco sin separación.
const VARIANTES = {
  primario: 'bg-bosque-700 text-white shadow-suave hover:bg-bosque-900 focus-visible:ring-bosque-700 focus-visible:ring-offset-2',
  secundario: 'bg-[#F0F3EF] text-tinta hover:bg-musgo focus-visible:ring-bosque-700 focus-visible:ring-offset-2',
  'peligro-suave': 'bg-copihue-suave text-copihue hover:bg-[#F7DDE2] focus-visible:ring-copihue focus-visible:ring-offset-2',
  vidrio: 'bg-white/[0.16] text-white hover:bg-white/25 focus-visible:ring-white',
};

const TAMANOS = {
  md: { texto: 'h-12 px-5 text-base', icono: 'h-12 w-12', pxIcono: 20 },
  lg: { texto: 'h-14 px-6 text-lg', icono: 'h-14 w-14', pxIcono: 24 },
};

const FORMAS = {
  capsula: 'rounded-full',
  redondeada: 'rounded-2xl',
};

function elegir<T extends Record<string, unknown>>(mapa: T, clave: keyof T, nombreProp: string) {
  if (!Object.prototype.hasOwnProperty.call(mapa, clave)) {
    throw new Error(`Boton: ${nombreProp} "${String(clave)}" no existe. Opciones: ${Object.keys(mapa).join(', ')}.`);
  }
  return mapa[clave];
}

/**
 * Botón base del diseño.
 *
 * @param {object} props
 * @param {'primario'|'secundario'|'peligro-suave'|'vidrio'} [props.variante='primario'] `vidrio` es
 *   texto blanco sobre blanco 16 %: solo para fondos oscuros (fotos, cápsulas de vidrio oscuro).
 * @param {'md'|'lg'} [props.tamano='md'] md = 48 px de alto, lg = 56 px.
 * @param {'capsula'|'redondeada'} [props.forma='capsula'] Ignorada con `soloIcono` (siempre circular).
 * @param {import('react').ElementType} [props.as='button'] Elemento a renderizar: 'button', 'a' o un
 *   componente como `Link` de react-router (`<Boton as={Link} to="/mapa">`).
 * @param {import('react').ElementType} [props.icono] Componente de ícono (p. ej. de `./iconos.js`),
 *   se muestra a la izquierda del texto y se oculta a lectores de pantalla.
 * @param {boolean} [props.soloIcono=false] Botón circular solo con el ícono. Exige `aria-label`
 *   (o `aria-labelledby`) porque no hay texto visible que lo nombre.
 * @param {string} [props.className] Clases extra (posición, márgenes, ancho).
 * @param {import('react').ReactNode} [props.children] Texto del botón.
 */
const Boton = forwardRef<HTMLButtonElement, BotonProps>(function Boton(
  {
    variante = 'primario',
    tamano = 'md',
    forma = 'capsula',
    as: Elemento = 'button',
    icono: Icono,
    soloIcono = false,
    className = '',
    children,
    ...resto
  },
  ref,
) {
  if (soloIcono && (!Icono || (!resto['aria-label'] && !resto['aria-labelledby']))) {
    throw new Error('Boton: un botón con `soloIcono` necesita `icono` y `aria-label` (o `aria-labelledby`).');
  }

  const medidas = elegir(TAMANOS, tamano, 'tamano');
  const clases = [
    BASE,
    elegir(VARIANTES, variante, 'variante'),
    soloIcono ? `${medidas.icono} rounded-full p-0` : `${medidas.texto} ${elegir(FORMAS, forma, 'forma')}`,
    className,
  ].join(' ');

  // Solo se completan cuando quien usa el botón no los definió.
  const atributosElemento: Record<string, string> = {};
  // Evita que un botón dentro de un <form> lo envíe por accidente.
  if (Elemento === 'button' && resto.type === undefined) atributosElemento.type = 'button';
  // Los enlaces a otra pestaña no deben dar a la página destino acceso a window.opener.
  if (resto.target === '_blank' && resto.rel === undefined) atributosElemento.rel = 'noopener noreferrer';

  return (
    <Elemento ref={ref} className={clases} {...resto} {...atributosElemento}>
      {Icono && <Icono aria-hidden="true" focusable="false" size={medidas.pxIcono} strokeWidth={2.25} />}
      {!soloIcono && children}
    </Elemento>
  );
});

export default Boton;
