import { useState } from 'react';
import type { RutaNarrada } from '../../helpers/rutas/ruta.ts';
import otono from '../../assets/jardin2.jpg';
import rama from '../../assets/ruta-rama.jpg';
import bosque from '../../assets/ruta-bosque.jpg';

// Fotos del jardín para las rutas que no traen una propia. `rama` y `bosque` son cuadros del video
// de portada.
const FOTOS_JARDIN = [otono, rama, bosque];

/**
 * La foto de una ruta, decorativa: la de su primera parada con imagen o, si no hay (o no carga), una
 * del jardín. `indice` es su lugar en la lista, para que tenga la misma foto en todas las pantallas.
 */
export default function FotoRuta({ ruta, indice, prioritaria = false, className = '' }: { ruta: RutaNarrada; indice: number; prioritaria?: boolean; className?: string }) {
  const [rota, setRota] = useState('');
  const delJardin = FOTOS_JARDIN[Math.max(0, indice) % FOTOS_JARDIN.length];
  const propia = ruta.paradas.find(({ imagenes }) => imagenes.length > 0)?.imagenes[0] ?? '';
  return <img src={propia && propia !== rota ? propia : delJardin} alt="" loading={prioritaria ? 'eager' : 'lazy'} decoding="async" onError={() => setRota(propia)} className={`absolute inset-0 h-full w-full object-cover ${className}`} />;
}
