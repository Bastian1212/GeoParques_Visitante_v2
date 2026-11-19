import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import jardin2 from '../assets/jardin2.jpg';
const logo = '/splash_screens/icon.png';
import useConfiguracion from '../hooks/configuracion/useConfiguracion';
import useContenidoInicio from './contenidoPaginaInicial/useContenidoInicio';
import { Boton, CapsulaVidrio } from './ui/index.ts';
import { Map, ScanLine } from './ui/iconos.ts';

/** El vertical es un recorte del horizontal: pesa menos y es lo que se ve en un teléfono. */
interface VideoPortada { horizontal: string; vertical: string }

export default function ContenidoInicial2({ video }: { video?: VideoPortada }) {
  const { t } = useTranslation();
  const { idioma, selectIdiomaI18neEncuesta } = useConfiguracion();
  const { contenido, cargando, error, reintentar } = useContenidoInicio('/info-vista-inicial/portada-inicial/', idioma);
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

  return (
    <section data-animacion="portada" className="relative isolate flex min-h-screen min-h-svh flex-col overflow-hidden bg-bosque-900 text-white">
      <img src={jardin2} alt="" className="mov-hero-foto absolute inset-0 -z-20 h-full w-full object-cover" />
      {video && permiteVideo && (
        <video autoPlay muted loop playsInline aria-hidden="true" onPlaying={() => setVideoReproduciendo(true)} className={`absolute inset-0 -z-20 h-full w-full object-cover transition-opacity duration-700 ease-(--mov-curva-salida) ${videoReproduciendo ? 'opacity-100' : 'opacity-0'}`}>
          {/* El navegador elige la fuente al cargar; girar el teléfono después no la cambia. */}
          <source src={video.vertical} type="video/mp4" media="(orientation: portrait)" />
          <source src={video.horizontal} type="video/mp4" />
        </video>
      )}
      {/* En teléfono el texto ocupa la mitad inferior y el video tiene neblina y cielo claros: el
          velo se mantiene oscuro hasta esa zona. En computador lo cubre el degradado lateral. */}
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-linear-to-b from-black/40 via-black/45 via-45% to-bosque-900/95 lg:via-black/25 lg:via-50% lg:to-bosque-900/90" />
      {/* En computador el texto queda a la izquierda sobre una foto ancha: se oscurece ese lado. */}
      <div aria-hidden="true" className="absolute inset-y-0 left-0 -z-10 hidden w-3/4 bg-linear-to-r from-black/55 to-transparent lg:block" />
      <header className="mov-hero-paso mx-auto flex w-full max-w-6xl items-center justify-between gap-2 px-5 pt-[calc(24px+env(safe-area-inset-top))] sm:px-8 lg:max-w-[1296px] lg:px-12">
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
      <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col justify-end px-6 pb-44 pt-24 sm:px-8 sm:pb-48 lg:max-w-[1296px] lg:px-12 lg:pb-32">
        {cargando && <p role="status">{t('app.general.cargando')}</p>}
        <h1 className={`${contenido?.titulo ? 'mov-hero-paso ' : ''}max-w-xl font-display text-[44px] font-bold leading-[0.98] tracking-[-0.035em] font-stretch-75% text-shadow-[0_2px_16px_rgb(0_0_0/0.35)] sm:text-[56px] lg:max-w-3xl lg:text-[64px]`} style={contenido?.titulo ? { animationDelay: '50ms' } : undefined}>{contenido?.titulo || (error ? t('app.nav.inicio') : '')}</h1>
        {contenido?.contenido && <p className="mov-hero-paso mt-5 max-w-md text-lg leading-relaxed text-white text-shadow-[0_1px_10px_rgb(0_0_0/0.45)] lg:text-white/90" style={{ animationDelay: '100ms' }}>{contenido.contenido}</p>}
        {error && <div role="alert" className="mt-4 max-w-md"><p>{t('app.general.errorCarga')}</p><button type="button" onClick={reintentar} className="mov-enlace mt-2 min-h-11 underline underline-offset-4">{t('app.general.reintentar')}</button></div>}
        <div className="mov-hero-paso mt-8 flex max-w-md flex-col gap-3 sm:flex-row" style={{ animationDelay: '150ms' }}>
          <Boton as={Link} to="/mapa" variante="secundario" icono={Map} className="mov-enlace bg-white! text-bosque-900!">{t('app.inicio.explorarMapa')}</Boton>
          {/* `!`: si no, el bg-white/16 de la variante le gana al fondo oscuro y el texto blanco
              queda sin contraste sobre un video claro. */}
          <Boton as={Link} to="/qr" variante="vidrio" icono={ScanLine} className="mov-enlace vidrio-oscuro!">{t('app.inicio.escanearQr')}</Boton>
        </div>
      </div>
    </section>
  );
}
