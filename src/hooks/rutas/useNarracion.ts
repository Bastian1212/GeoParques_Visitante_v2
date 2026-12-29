import { useCallback, useEffect, useRef, useState } from 'react';
import { LENGUA_VOZ, dividirEnFrases, elegirVoz, fraseEnFraccion } from '../../helpers/rutas/narracion.ts';
import { crearPrecarga, type Precarga } from '../../helpers/rutas/precarga.ts';
import type { Idioma, Relato } from '../../helpers/rutas/ruta.ts';

export type EstadoNarracion = 'detenida' | 'sonando' | 'pausada' | 'terminada';

// Con mala señal no se deja al visitante esperando en silencio: pasado esto, lee el teléfono.
const ESPERA_GRABACION_MS = 6000;
// 10 ms de silencio (WAV) para desbloquear el audio en iPhone dentro del toque inicial.
const SILENCIO = 'data:audio/wav;base64,UklGRnQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YVAAAACAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgA==';

const sintetizador = () => (typeof window !== 'undefined' && 'speechSynthesis' in window ? window.speechSynthesis : null);

const crearPrecargaNavegador = () => crearPrecarga({
  descargar: async (url, señal) => {
    const respuesta = await fetch(url, { signal: señal, credentials: 'omit' });
    if (!respuesta.ok) throw new Error(`Audio ${respuesta.status}`);
    const blob = await respuesta.blob();
    // Un portal de wifi puede responder 200 con una página en vez del audio.
    if (!blob.type.startsWith('audio/')) throw new Error('La respuesta no es un audio');
    return blob;
  },
  crearUrl: (blob) => URL.createObjectURL(blob),
  soltarUrl: (url) => URL.revokeObjectURL(url),
});

/**
 * Narra un relato: con su grabación si la tiene y, si no hay, falla o tarda, con la voz del
 * teléfono desde donde iba. Con la voz, pausar corta la frase en curso y continuar la retoma
 * desde su inicio: es lo único que funciona igual en iPhone, Android y computador.
 *
 * iPhone solo deja sonar después de un toque, y para el audio el permiso queda en el elemento
 * que se tocó: por eso hay uno solo y `desbloquear` debe llamarse dentro del manejador del toque
 * que inicia el recorrido, para que las paradas siguientes suenen solas.
 */
export default function useNarracion() {
  const [estado, setEstado] = useState<EstadoNarracion>('detenida');
  const [progreso, setProgreso] = useState(0);
  const [conGrabacion, setConGrabacion] = useState(false);
  const frases = useRef<string[]>([]);
  const indice = useRef(0);
  const idioma = useRef<Idioma>('es');
  // Cada lectura nueva invalida los avisos de la anterior (cancel() también dispara onend/onerror).
  const turno = useRef(0);
  const voces = useRef<SpeechSynthesisVoice[]>([]);
  const audio = useRef<HTMLAudioElement | null>(null);
  // Qué suena: los avisos del elemento de audio solo cuentan mientras manda la grabación.
  const medio = useRef<'voz' | 'grabacion'>('voz');
  const enPausa = useRef(false);
  const espera = useRef<number | undefined>(undefined);
  const precarga = useRef<Precarga | null>(null);

  /** Calla todo e invalida los avisos pendientes. */
  const callar = useCallback(() => {
    turno.current += 1;
    window.clearTimeout(espera.current);
    sintetizador()?.cancel();
    audio.current?.pause();
  }, []);

  const leerDesde = useCallback((desde: number) => {
    callar();
    enPausa.current = false;
    medio.current = 'voz';
    setConGrabacion(false);
    const voz = sintetizador();
    if (!voz) { setEstado('detenida'); return; } // Queda el texto en pantalla.
    const miTurno = turno.current;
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
  }, [callar]);

  /** La grabación no sirve: sigue la voz del teléfono desde la frase en que iba. */
  const seguirConVoz = useCallback((motivo: string) => {
    if (medio.current !== 'grabacion') return;
    console.warn('[narración] sigue la voz del teléfono:', motivo);
    const { currentTime = 0, duration = NaN } = audio.current ?? {};
    const frase = fraseEnFraccion(frases.current, currentTime / duration);
    if (!enPausa.current) { leerDesde(frase); return; }
    // Falló estando en pausa: se respeta la pausa y al continuar habla el teléfono.
    medio.current = 'voz';
    indice.current = frase;
  }, [leerDesde]);

  const vigilarEspera = useCallback(() => {
    window.clearTimeout(espera.current);
    espera.current = window.setTimeout(() => seguirConVoz('la grabación tarda demasiado'), ESPERA_GRABACION_MS);
  }, [seguirConVoz]);

  const reproducir = useCallback((elemento: HTMLAudioElement) => {
    const miTurno = turno.current;
    enPausa.current = false;
    setEstado('sonando');
    vigilarEspera();
    elemento.play().catch((error: unknown) => {
      if (miTurno === turno.current) seguirConVoz(error instanceof Error ? error.name : 'no se pudo reproducir');
    });
  }, [seguirConVoz, vigilarEspera]);

  useEffect(() => {
    const voz = sintetizador();
    const cargar = () => { voces.current = voz?.getVoices() ?? []; };
    cargar();
    voz?.addEventListener('voiceschanged', cargar);

    const elemento = new Audio();
    elemento.preload = 'auto';
    audio.current = elemento;
    precarga.current = crearPrecargaNavegador();
    const manda = () => medio.current === 'grabacion';
    const avisos: Partial<Record<keyof HTMLMediaElementEventMap, () => void>> = {
      playing: () => { window.clearTimeout(espera.current); if (manda()) setEstado('sonando'); },
      waiting: () => { if (manda() && !elemento.paused) vigilarEspera(); },
      timeupdate: () => {
        if (!manda() || !(elemento.duration > 0)) return;
        // Si el tiempo corre, no está atascada (algunos navegadores no repiten «playing»).
        if (!elemento.paused && elemento.currentTime > 0) window.clearTimeout(espera.current);
        setProgreso(elemento.currentTime / elemento.duration);
      },
      // También pausa el sistema: una llamada, los audífonos que se desconectan…
      pause: () => {
        if (!manda() || !elemento.paused || elemento.ended) return;
        window.clearTimeout(espera.current);
        enPausa.current = true;
        setEstado((actual) => (actual === 'sonando' ? 'pausada' : actual));
      },
      ended: () => { if (manda()) { window.clearTimeout(espera.current); setProgreso(1); setEstado('terminada'); } },
      error: () => seguirConVoz('no se pudo cargar la grabación'),
    };
    for (const [nombre, atender] of Object.entries(avisos)) elemento.addEventListener(nombre, atender);
    return () => {
      for (const [nombre, atender] of Object.entries(avisos)) elemento.removeEventListener(nombre, atender);
      voz?.removeEventListener('voiceschanged', cargar);
      callar();
      medio.current = 'voz';
      elemento.removeAttribute('src');
      audio.current = null;
      precarga.current?.vaciar();
      precarga.current = null;
    };
  }, [callar, seguirConVoz, vigilarEspera]);

  const narrar = useCallback(({ relato, idiomaRelato, audio: grabacion }: Pick<Relato, 'relato' | 'idiomaRelato' | 'audio'>) => {
    frases.current = dividirEnFrases(relato);
    idioma.current = idiomaRelato;
    setProgreso(0);
    const elemento = audio.current;
    if (!grabacion || !elemento) { leerDesde(0); return; }
    callar();
    medio.current = 'grabacion';
    setConGrabacion(true);
    elemento.src = precarga.current?.usar(grabacion) ?? grabacion;
    reproducir(elemento);
  }, [callar, leerDesde, reproducir]);

  const pausar = useCallback(() => {
    callar();
    enPausa.current = true;
    setEstado('pausada');
  }, [callar]);

  const continuar = useCallback(() => {
    if (medio.current === 'grabacion' && audio.current) reproducir(audio.current);
    else leerDesde(indice.current);
  }, [leerDesde, reproducir]);

  const repetir = useCallback(() => {
    if (medio.current !== 'grabacion' || !audio.current) { leerDesde(0); return; }
    callar();
    audio.current.currentTime = 0;
    setProgreso(0);
    reproducir(audio.current);
  }, [callar, leerDesde, reproducir]);

  const detener = useCallback(() => {
    callar();
    setEstado('detenida');
    setProgreso(0);
  }, [callar]);

  const desbloquear = useCallback(() => {
    callar();
    medio.current = 'voz';
    setEstado('detenida');
    const elemento = audio.current;
    if (elemento) {
      elemento.src = SILENCIO;
      // Si no se puede, cada relato lo vuelve a intentar y, en último caso, lee el teléfono.
      elemento.play().catch(() => {});
    }
    const voz = sintetizador();
    if (!voz) return;
    const silencio = new SpeechSynthesisUtterance(' ');
    silencio.volume = 0;
    voz.speak(silencio);
  }, [callar]);

  /** Adelanta la descarga de estas grabaciones y suelta las demás. */
  const precargar = useCallback((urls: readonly string[]) => precarga.current?.pedir(urls), []);

  return { disponible: conGrabacion || sintetizador() !== null, estado, progreso, narrar, pausar, continuar, repetir, detener, desbloquear, precargar };
}
