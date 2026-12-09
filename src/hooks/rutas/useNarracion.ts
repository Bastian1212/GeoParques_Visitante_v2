import { useCallback, useEffect, useRef, useState } from 'react';
import { LENGUA_VOZ, dividirEnFrases, elegirVoz } from '../../helpers/rutas/narracion.ts';
import type { Idioma } from '../../helpers/rutas/ruta.ts';

export type EstadoNarracion = 'detenida' | 'sonando' | 'pausada' | 'terminada';

const sintetizador = () => (typeof window !== 'undefined' && 'speechSynthesis' in window ? window.speechSynthesis : null);

/**
 * Lee un relato con la voz del teléfono. Pausar corta la frase en curso y continuar la retoma
 * desde su inicio: es lo único que funciona igual en iPhone, Android y computador.
 *
 * iPhone solo deja hablar después de un toque: `desbloquear` debe llamarse dentro del manejador
 * del toque que inicia el recorrido, para que las paradas siguientes suenen solas.
 */
export default function useNarracion() {
  const [estado, setEstado] = useState<EstadoNarracion>('detenida');
  const [progreso, setProgreso] = useState(0);
  const frases = useRef<string[]>([]);
  const indice = useRef(0);
  const idioma = useRef<Idioma>('es');
  // Cada lectura nueva invalida los avisos de la anterior (cancel() también dispara onend/onerror).
  const turno = useRef(0);
  const voces = useRef<SpeechSynthesisVoice[]>([]);

  useEffect(() => {
    const voz = sintetizador();
    if (!voz) return undefined;
    const cargar = () => { voces.current = voz.getVoices(); };
    cargar();
    voz.addEventListener('voiceschanged', cargar);
    return () => {
      voz.removeEventListener('voiceschanged', cargar);
      turno.current += 1;
      voz.cancel();
    };
  }, []);

  const leerDesde = useCallback((desde: number) => {
    const voz = sintetizador();
    if (!voz) return;
    const miTurno = ++turno.current;
    voz.cancel();
    const decir = (i: number) => {
      if (miTurno !== turno.current) return;
      indice.current = i;
      setProgreso(frases.current.length ? i / frases.current.length : 1);
      if (i >= frases.current.length) { setEstado('terminada'); return; }
      const frase = new SpeechSynthesisUtterance(frases.current[i]);
      frase.lang = LENGUA_VOZ[idioma.current];
      const elegida = elegirVoz(voces.current, idioma.current);
      if (elegida) frase.voice = elegida;
      frase.onend = () => decir(i + 1);
      frase.onerror = (evento) => {
        if (miTurno !== turno.current || evento.error === 'interrupted' || evento.error === 'canceled') return;
        // Sin voz (p. ej. no hay voces instaladas): queda el texto en pantalla para leerlo.
        console.warn('[narración] la voz del teléfono falló:', evento.error);
        setEstado('detenida');
      };
      voz.speak(frase);
    };
    setEstado('sonando');
    decir(desde);
  }, []);

  const narrar = useCallback((texto: string, idiomaTexto: Idioma) => {
    frases.current = dividirEnFrases(texto);
    idioma.current = idiomaTexto;
    leerDesde(0);
  }, [leerDesde]);

  const pausar = useCallback(() => {
    turno.current += 1;
    sintetizador()?.cancel();
    setEstado('pausada');
  }, []);

  const continuar = useCallback(() => leerDesde(indice.current), [leerDesde]);
  const repetir = useCallback(() => leerDesde(0), [leerDesde]);

  const detener = useCallback(() => {
    turno.current += 1;
    sintetizador()?.cancel();
    setEstado('detenida');
    setProgreso(0);
  }, []);

  const desbloquear = useCallback(() => {
    const voz = sintetizador();
    if (!voz) return;
    const silencio = new SpeechSynthesisUtterance(' ');
    silencio.volume = 0;
    voz.speak(silencio);
  }, []);

  return { disponible: sintetizador() !== null, estado, progreso, narrar, pausar, continuar, repetir, detener, desbloquear };
}
