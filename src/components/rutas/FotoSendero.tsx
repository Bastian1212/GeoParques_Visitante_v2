import { useMemo, type CSSProperties } from 'react';
import { dibujarRuta } from '../../helpers/rutas/dibujo.ts';
import { prepararRuta } from '../../helpers/rutas/progreso.ts';
import type { RutaNarrada } from '../../helpers/rutas/ruta.ts';
import FotoRuta from './FotoRuta';

const ANCHO = 400;
const ALTO = 300;

/**
 * La foto de la ruta con su sendero dibujado encima. Es decorativa (aria-hidden): el nombre de la
 * ruta va en el texto. El tamaño lo pone quien la usa.
 */
export default function FotoSendero({ ruta, indice, prioritaria = false, className = '' }: { ruta: RutaNarrada; indice: number; prioritaria?: boolean; className?: string }) {
  return (
    <span aria-hidden="true" className={`relative isolate block overflow-hidden rounded-3xl bg-bosque-900 ${className}`}>
      <FotoRuta ruta={ruta} indice={indice} prioritaria={prioritaria} className="mov-foto" />
      {/* Oscurece la foto lo justo para que el sendero blanco se lea también sobre las zonas claras. */}
      <span className="absolute inset-0 bg-bosque-900/30" />
      <SenderoDibujado key={ruta.id} ruta={ruta} />
    </span>
  );
}

/** El sendero se traza de principio a fin y cada parada aparece cuando la línea pasa por ella. */
function SenderoDibujado({ ruta }: { ruta: RutaNarrada }) {
  const { linea, paradas } = useMemo(() => {
    const dibujo = dibujarRuta(ruta.trazado, ruta.paradas.map(({ posicion }) => posicion), ANCHO, ALTO, 40);
    const { acumulado, avanceParada } = prepararRuta(ruta);
    const largo = acumulado[acumulado.length - 1] || 1;
    // Parte del recorrido (0 a 1) en que queda cada parada: marca cuándo pasa la línea por ella.
    return { linea: dibujo.linea, paradas: dibujo.puntos.map((punto, i) => ({ ...punto, avance: (avanceParada.get(ruta.paradas[i].id) ?? 0) / largo })) };
  }, [ruta]);
  return (
    <svg viewBox={`0 0 ${ANCHO} ${ALTO}`} focusable="false" className="absolute inset-0 h-full w-full drop-shadow-[0_2px_6px_rgba(8,18,13,0.5)]">
      <path d={linea} pathLength={1} fill="none" stroke="#fff" strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" className="mov-sendero" />
      {paradas.map(({ x, y, avance }, i) => (
        <circle key={i} cx={x} cy={y} r={7} fill="#245C42" stroke="#fff" strokeWidth={3} className="mov-sendero-parada" style={{ '--avance': avance } as CSSProperties} />
      ))}
    </svg>
  );
}
