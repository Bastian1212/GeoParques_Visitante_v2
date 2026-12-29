import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import jardin2 from '../assets/jardin2.jpg';
const logo = '/splash_screens/icon.png';
import useConfiguracion from '../hooks/configuracion/useConfiguracion';
import useContenidoInicio from './contenidoPaginaInicial/useContenidoInicio';
import Traza from './contenidoPaginaInicial/sendero/Traza';
import { Boton, CapsulaVidrio } from './ui/index.ts';
import { Map, ScanLine } from './ui/iconos.ts';

/**
 * El título y el texto de la portada son fijos (`app.inicio.portada*` en las traducciones).
 * Con `true` vuelven a venir de la API, como los escriba el administrador.
 */
const PORTADA_DESDE_API: boolean = false;

/** El vertical es un recorte del horizontal: pesa menos y es lo que se ve en un teléfono. */
interface VideoPortada { horizontal: string; vertical: string }

export default function ContenidoInicial2({ video }: { video?: VideoPortada }) {
  const { t } = useTranslation();
  const { idioma, selectIdiomaI18neEncuesta } = useConfiguracion();
  const { contenido: contenidoApi, cargando, error, reintentar } = useContenidoInicio(PORTADA_DESDE_API ? '/info-vista-inicial/portada-inicial/' : null, idioma);
  const contenido = PORTADA_DESDE_API ? contenidoApi : { titulo: t('app.inicio.portadaTitulo'), contenido: t('app.inicio.portadaTexto') };
  // La foto es el estado inicial: jamás arranca video antes de conocer la preferencia de
  // movimiento ni si el visitante pidió ahorrar datos.
  const [permiteVideo, setPermiteVideo] = useState(false);
  // El video aparece recién cuando reproduce. Si el navegador bloquea la reproducción
  // automática (p. ej. modo de bajo consumo en iPhone), queda la foto.
  const [videoReproduciendo, setVideoReproduciendo] = useState(false);
  useEffect(() => {
    const preferencia = window.matchMedia('(prefers-reduced-motion: reduce)');
    // `connection` no está en los tipos DOM de TypeScript; solo lo exponen navegadores Chromium.
    const ahorraDatos = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData === true;
    const actualizar = () => {
      const permite = !preferencia.matches && !ahorraDatos;
      setPermiteVideo(permite);
      if (!permite) setVideoReproduciendo(false);
    };
    actualizar();
    preferencia.addEventListener('change', actualizar);
    return () => preferencia.removeEventListener('change', actualizar);
  }, []);

  // Al bajar, el video deja de verse: se pausa para no gastar batería (Safari no lo hace solo).
  const videoRef = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const nodo = videoRef.current;
    if (!nodo || !window.IntersectionObserver) return undefined;
    const observador = new IntersectionObserver(([entrada]) => {
      if (!entrada.isIntersecting) nodo.pause();
      // Si el navegador no deja reproducir, sigue la foto.
      else if (nodo.paused) nodo.play().catch(() => {});
    });
    observador.observe(nodo);
    return () => {
      observador.disconnect();
      // Chromium retiene el <source> con `media`, y con él toda la página, después de salir de Inicio.
      nodo.querySelectorAll('source').forEach((fuente) => fuente.removeAttribute('media'));
    };
  }, [permiteVideo]);

  // Un título corto llena la portada y su última palabra comparte fila con el texto (en computador).
  // Uno largo se achica y los botones van antes que el texto, para que no queden bajo la barra.
  const titulo = (contenido?.titulo || (error ? t('app.nav.inicio') : '')).trim();
  const palabras = titulo.split(/\s+/);
  const largo = titulo.length > 26;
  const cola = largo ? '' : palabras.pop() ?? '';
  const cabeza = palabras.join(' ');
  const medidas = {
    '--letras': Math.max(8, ...titulo.split(/\s+/).map((palabra) => palabra.length)),
    '--total': Math.max(15, cabeza.length),
    '--ajuste': titulo.length > 70 ? 0.42 : titulo.length > 48 ? 0.5 : largo ? 0.66 : 1,
  } as CSSProperties;
  // El nombre de la app va destacado donde aparezca, en cualquier idioma.
  const bajada = contenido?.contenido && (
    <p className="sd-bajada">
      {contenido.contenido.split(/(GeoParques)/).map((parte, i) => (parte === 'GeoParques' ? <strong key={i} translate="no">{parte}</strong> : parte))}
    </p>
  );

  return (
    <section data-animacion="portada" className={`sd-portada ${largo ? 'sd-portada-larga' : ''}`}>
      <img src={jardin2} alt="" className="mov-hero-foto sd-fondo" />
      {video && permiteVideo && (
        <video ref={videoRef} autoPlay muted loop playsInline aria-hidden="true" onPlaying={() => setVideoReproduciendo(true)} className={`sd-fondo transition-opacity duration-700 ease-(--mov-curva-salida) ${videoReproduciendo ? 'opacity-100' : 'opacity-0'}`}>
          {/* El navegador elige la fuente al cargar; girar el teléfono después no la cambia. */}
          <source src={video.vertical} type="video/mp4" media="(orientation: portrait)" />
          <source src={video.horizontal} type="video/mp4" />
        </video>
      )}
      <div aria-hidden="true" className="sd-velo" />
      <Traza />
      <header className="mov-hero-paso sd-cabecera">
        <Link to="/" className="mov-enlace flex items-center gap-2 rounded-full focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-white">
          {/* El dibujo ocupa solo el 83 % del PNG (el resto es blanco). Sin relleno y al 110 %
              llena ~91 % del círculo: el blanco queda como un borde fino sin cortar el pin. */}
          <span className="grid h-11 w-11 place-items-center overflow-hidden rounded-full bg-white lg:h-12 lg:w-12"><img src={logo} alt="" className="h-full w-full scale-110 object-contain" /></span>
          <span className="text-xl font-bold tracking-tight">GeoParques</span>
        </Link>
        <CapsulaVidrio as="div" role="group" aria-label={t('app.idioma.grupo')} className="flex p-1">
          {['es', 'en'].map((valor) => (
            <button key={valor} type="button" lang={valor} aria-pressed={idioma === valor} onClick={() => selectIdiomaI18neEncuesta(valor)} className={`mov-enlace min-h-11 min-w-11 rounded-full px-3 text-sm font-bold focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-white ${idioma === valor ? 'bg-white text-bosque-900' : 'text-white'}`}>
              {t(`app.idioma.${valor}`)}
            </button>
          ))}
        </CapsulaVidrio>
      </header>
      <div className="sd-cuerpo">
        <h1 className="sd-titular" style={medidas}>
          {cabeza && <span className="mov-hero-paso sd-cabeza" style={{ animationDelay: '50ms' }}>{cabeza} </span>}
          {cola && <span className="mov-hero-paso sd-cola" style={{ animationDelay: '50ms' }}>{cola}</span>}
        </h1>
        <div className="mov-hero-paso sd-copia" style={{ animationDelay: '100ms' }}>
          {!largo && bajada}
          {cargando && <p role="status">{t('app.general.cargando')}</p>}
          {error && <div role="alert"><p>{t('app.general.errorCarga')}</p><button type="button" onClick={reintentar} className="mov-enlace mt-2 min-h-11 underline underline-offset-4">{t('app.general.reintentar')}</button></div>}
          <div className="sd-acciones">
            <Boton as={Link} to="/mapa" variante="secundario" icono={Map} className="mov-enlace bg-white! text-bosque-900! focus-visible:ring-white! focus-visible:ring-offset-bosque-900!">{t('app.inicio.explorarMapa')}</Boton>
            {/* `!`: si no, el bg-white/16 de la variante le gana al fondo oscuro y el texto blanco
                queda sin contraste sobre un video claro. */}
            <Boton as={Link} to="/qr" variante="vidrio" icono={ScanLine} className="mov-enlace vidrio-oscuro!">{t('app.inicio.escanearQr')}</Boton>
          </div>
          {largo && bajada}
        </div>
      </div>
    </section>
  );
}
