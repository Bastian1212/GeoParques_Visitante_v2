import { useMemo } from 'react';
import { dibujarRuta } from '../../helpers/rutas/dibujo.ts';
import type { RutaNarrada } from '../../helpers/rutas/ruta.ts';

const LADO = 100;

/**
 * La forma del sendero con sus paradas, como ícono de la ruta. Es decorativa (aria-hidden): el
 * nombre de la ruta va en el texto. `tono` claro para fondos verde oscuro.
 */
export default function TrazoRuta({ ruta, tono = 'oscuro', fino = false, className = '' }: { ruta: RutaNarrada; tono?: 'oscuro' | 'claro'; fino?: boolean; className?: string }) {
  const { linea, puntos } = useMemo(() => dibujarRuta(ruta.trazado, ruta.paradas.map(({ posicion }) => posicion), LADO, LADO, 12), [ruta]);
  const trazo = tono === 'claro' ? '#D9F0DF' : '#245C42';
  const relleno = tono === 'claro' ? '#163A2A' : '#FFFFFF';
  return (
    <svg viewBox={`0 0 ${LADO} ${LADO}`} aria-hidden="true" focusable="false" className={className}>
      {/* En la versión fina el grosor no crece con el dibujo: igual de delgado pequeño o grande. */}
      <path d={linea} fill="none" stroke={trazo} strokeWidth={fino ? 2.5 : 4} vectorEffect={fino ? 'non-scaling-stroke' : undefined} strokeLinecap="round" strokeLinejoin="round" />
      {puntos.map(({ x, y }, i) => <circle key={i} cx={x} cy={y} r={fino ? 3 : 4.5} fill={fino ? trazo : relleno} stroke={trazo} strokeWidth={fino ? 0 : 2.5} />)}
    </svg>
  );
}
