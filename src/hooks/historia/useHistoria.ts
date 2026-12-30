import { useCallback, useEffect, useMemo, useState } from 'react';
import useNarracion from '../rutas/useNarracion';
import useRutas from '../rutas/useRutas';
import { supabase } from '../../config/supabase.ts';
import { urlDeVoz, type CapituloHistoria } from '../../helpers/historia/historia.ts';
import type { Idioma } from '../../helpers/rutas/ruta.ts';

// Un respiro entre un capítulo y el siguiente.
const PAUSA_MS = 900;

/** Cuenta la historia capítulo por capítulo, sin volver a tocar la pantalla. */
export default function useHistoria(capitulos: readonly CapituloHistoria[], idioma: Idioma) {
  const { disponible, estado, progreso, narrar, pausar, continuar, detener, desbloquear, precargar } = useNarracion();
  const { rutas } = useRutas();
  /** Capítulo que suena, o null si no se ha empezado. */
  const [actual, setActual] = useState<number | null>(null);

  // Las voces están en Supabase. Varios capítulos son relatos que ya se grabaron para las rutas y usan
  // esa misma; los demás traen la suya. Sin grabación lee el teléfono.
  const voces = useMemo(() => {
    const todas = new Map<string, string>();
    for (const { capsulas } of rutas) for (const { id, audio, idiomaRelato } of capsulas) if (audio && idiomaRelato === idioma) todas.set(id, audio);
    for (const { id, voz } of capitulos) {
      const url = voz && urlDeVoz(voz, supabase);
      if (url) todas.set(id, url);
    }
    return todas;
  }, [rutas, capitulos, idioma]);

  const contar = useCallback((indice: number) => {
    const capitulo = capitulos[indice];
    if (!capitulo) return;
    setActual(indice);
    narrar({ relato: capitulo.relato, idiomaRelato: idioma, audio: voces.get(capitulo.id) ?? null });
  }, [capitulos, idioma, narrar, voces]);

  /** Debe llamarse dentro del toque: iPhone solo deja sonar después de un gesto. */
  const escuchar = useCallback((indice: number) => {
    desbloquear();
    contar(indice);
  }, [contar, desbloquear]);

  const cerrar = useCallback(() => { detener(); setActual(null); }, [detener]);

  useEffect(() => {
    if (estado !== 'terminada' || actual === null || actual + 1 >= capitulos.length) return undefined;
    const espera = window.setTimeout(() => contar(actual + 1), PAUSA_MS);
    return () => window.clearTimeout(espera);
  }, [estado, actual, capitulos.length, contar]);

  // El capítulo que viene se descarga antes, para que no haya silencio entre uno y otro.
  const siguiente = actual === null ? undefined : voces.get(capitulos[actual + 1]?.id);
  useEffect(() => { precargar(siguiente ? [siguiente] : []); }, [precargar, siguiente]);

  // Al cambiar de idioma no sigue la voz del anterior.
  useEffect(() => cerrar, [idioma, cerrar]);

  const terminada = estado === 'terminada' && actual === capitulos.length - 1;
  return { disponible, actual, progreso, terminada, sonando: estado === 'sonando' || (estado === 'terminada' && !terminada), escuchar, pausar, continuar, cerrar };
}
