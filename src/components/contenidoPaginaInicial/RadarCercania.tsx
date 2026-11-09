import type { CSSProperties } from 'react';
import { PinHito } from '../ui/index.ts';
import { CONFIG_GEO } from '../../helpers/geo/config.ts';

// Geometría del radar (caja de 280 × 220 px). El visitante está en el centro y la onda llega a
// 120 px de radio en un ciclo de 3,2 s (ver `mov-radar-*` en estilos.css). Ese radio representa
// el radio real de Cerca de mí, así que las distancias del dibujo se pueden pasar a metros.
const CENTRO = { x: 140, y: 110 };
const RADIO_ONDA_PX = 120;
const CICLO_S = 3.2;
const ANCHO_PIN = 26;
// La punta del pin está en y = 36 de un viewBox de 38: así la punta queda sobre la posición del árbol.
const ALTO_HASTA_PUNTA = (ANCHO_PIN * 36) / 30;

/** Árboles del dibujo, del más cercano al más lejano, con su distancia en metros y el momento
 *  del ciclo en que la onda los alcanza (la onda crece en forma lineal). */
export const ARBOLES_RADAR = [{ x: 83, y: 143 }, { x: 197, y: 65 }, { x: 215, y: 179 }]
  .map((punto) => {
    const distancia = Math.hypot(punto.x - CENTRO.x, punto.y - CENTRO.y);
    return {
      ...punto,
      metros: Math.round((distancia / RADIO_ONDA_PX) * CONFIG_GEO.radioEntradaM),
      retraso: `${((distancia / RADIO_ONDA_PX) * CICLO_S).toFixed(2)}s`,
    };
  })
  .sort((a, b) => a.metros - b.metros);

const TONOS = {
  // Sobre fondos claros (musgo, liquen).
  claro: {
    anillos: ['border-bosque-700/15', 'border-bosque-700/25', 'border-bosque-700/35 bg-bosque-700/10'],
    onda: 'border-bosque-700/50 bg-bosque-700/5',
  },
  // Sobre el verde bosque oscuro del bloque de Inicio.
  oscuro: {
    anillos: ['border-white/10', 'border-white/15', 'border-white/25 bg-white/5'],
    onda: 'border-[#7FD49A]/70 bg-[#7FD49A]/10',
  },
} as const;

function estiloArbol({ x, y, retraso }: (typeof ARBOLES_RADAR)[number]): CSSProperties {
  return { left: x - ANCHO_PIN / 2, top: y - ALTO_HASTA_PUNTA, animationDelay: retraso };
}

/**
 * Radar decorativo del bloque «Cerca de mí» de Inicio: una onda sale de la ubicación del
 * visitante y cada árbol, con el mismo pin del mapa, destella al ser alcanzado. Con movimiento
 * reducido queda quieto. Es decorativo: el texto del bloque ya explica la función.
 * Quien lo usa decide su posición, que debe ser `relative` o `absolute` (sus capas internas son
 * absolutas respecto de la caja).
 */
export default function RadarCercania({ className = 'relative', tono = 'claro' }: { className?: string; tono?: keyof typeof TONOS }) {
  const { anillos, onda } = TONOS[tono];
  return (
    <div aria-hidden="true" className={`h-[220px] w-[280px] ${className}`}>
      <span className={`absolute left-5 top-[-10px] h-60 w-60 rounded-full border-[1.5px] ${anillos[0]}`} />
      <span className={`absolute left-[65px] top-[35px] h-[150px] w-[150px] rounded-full border-[1.5px] ${anillos[1]}`} />
      <span className={`absolute left-[105px] top-[75px] h-[70px] w-[70px] rounded-full border-[1.5px] ${anillos[2]}`} />
      <span className={`mov-radar-onda absolute left-5 top-[-10px] h-60 w-60 scale-0 rounded-full border-[1.5px] ${onda}`} />
      <span className="mov-radar-ubicacion absolute left-[131px] top-[101px] h-[18px] w-[18px] rounded-full border-[3px] border-white bg-ubicacion" />
      {ARBOLES_RADAR.map((arbol) => (
        <span key={`${arbol.x}-${arbol.y}`} className="mov-radar-arbol absolute origin-bottom drop-shadow-[0_2px_3px_rgba(0,0,0,0.3)]" style={estiloArbol(arbol)}>
          <PinHito tipo="arbol" ancho={ANCHO_PIN} className="block" />
        </span>
      ))}
    </div>
  );
}
