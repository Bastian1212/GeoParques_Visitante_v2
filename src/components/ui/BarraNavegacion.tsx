interface Props { textos: Record<'inicio' | 'mapa' | 'especies' | 'qr', string>; etiqueta: string; className?: string }
import { NavLink } from 'react-router-dom';
import CapsulaVidrio from './CapsulaVidrio.tsx';
import { Home, Leaf, Map as IconoMapa, ScanLine } from './iconos.ts';

// `fin: true` en Inicio: sin él, "/" quedaría activo en todas las rutas.
const ITEMS: Array<{ clave: 'inicio' | 'mapa' | 'especies' | 'qr'; ruta: string; Icono: typeof Home; fin?: boolean }> = [
  { clave: 'inicio', ruta: '/', Icono: Home, fin: true },
  { clave: 'mapa', ruta: '/mapa', Icono: IconoMapa },
  { clave: 'especies', ruta: '/especies', Icono: Leaf },
  { clave: 'qr', ruta: '/qr', Icono: ScanLine },
];

const CLASE_ITEM = 'mov-control flex h-full w-full items-center justify-center rounded-full transition-colors '
  + 'focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-white '
  + 'lg:w-auto lg:gap-2 lg:px-[18px] lg:text-[15px] lg:font-bold';

/**
 * Barra de navegación principal: cápsula de vidrio flotante sobre el borde inferior.
 * Desde 1024 px (lg) sube al borde superior, centrada, y muestra el nombre de cada destino.
 * En teléfono cada destino es solo ícono, así que su nombre accesible sale de `textos`; NavLink
 * marca el destino actual con `aria-current="page"`.
 * Se mantiene montada al cambiar de ruta para conservar el foco y el contexto espacial.
 *
 * @param {object} props
 * @param {{ inicio: string, mapa: string, especies: string, qr: string }} props.textos Nombres
 *   accesibles ya traducidos de cada destino.
 * @param {string} props.etiqueta Nombre accesible del `<nav>` (p. ej. "Navegación principal").
 * @param {string} [props.className] Clases extra para el `<nav>`.
 */
export default function BarraNavegacion({ textos, etiqueta, className = '' }: Props) {
  const faltantes = ITEMS.filter(({ clave }) => !textos?.[clave]).map(({ clave }) => `textos.${clave}`);
  if (!etiqueta) faltantes.push('etiqueta');
  if (faltantes.length > 0) {
    throw new Error(`BarraNavegacion: faltan textos accesibles: ${faltantes.join(', ')}.`);
  }

  return (
    <nav
      aria-label={etiqueta}
      className={'fixed inset-x-4 bottom-[calc(20px+env(safe-area-inset-bottom))] z-1100 '
        // En lg el `left` lo decide quien la usa (centro de la página o del área libre del mapa).
        + 'lg:inset-x-auto lg:bottom-auto lg:top-5 lg:w-max lg:max-w-none lg:-translate-x-1/2 '
        + className}
    >
      <CapsulaVidrio as="ul" className="grid h-[68px] grid-cols-4 gap-1 p-1.5 lg:flex lg:h-14">
        {ITEMS.map(({ clave, ruta, Icono, fin }) => (
          <li key={clave} className="h-full">
            <NavLink
              to={ruta}
              end={fin}
              aria-label={textos[clave]}
              className={({ isActive }) => `${CLASE_ITEM} ${isActive ? 'bg-white/20 text-white' : 'text-white/90 hover:bg-white/10'}`}
            >
              {({ isActive }) => (
                <>
                  <Icono aria-hidden="true" focusable="false" size={24} strokeWidth={isActive ? 2.6 : 2} className="lg:size-5" />
                  <span aria-hidden="true" className="hidden lg:inline">{textos[clave]}</span>
                </>
              )}
            </NavLink>
          </li>
        ))}
      </CapsulaVidrio>
    </nav>
  );
}
