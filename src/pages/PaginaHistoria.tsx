import { useCallback, useEffect, useMemo, useRef } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import Capitulo, { fotoHistoria } from '../components/historia/Capitulo';
import Reproductor from '../components/historia/Reproductor';
import escritos from '../components/historia/capitulos.json';
import portada from '../components/historia/portada.json';
import fuentes from '../components/historia/fuentes.json';
import creditoFoto from '../components/historia/creditoFoto.ts';
import Footer from '../components/footer/Footer';
import '../components/contenidoPaginaInicial/sendero/sendero.css';
import '../components/historia/historia.css';
import { Boton } from '../components/ui/index.ts';
import { ArrowLeft, Headphones, Pause } from '../components/ui/iconos.ts';
import { capitulosEn, minutosDeEscucha, type CapituloEscrito } from '../helpers/historia/historia.ts';
import { idiomaDe } from '../helpers/rutas/ruta.ts';
import useHistoria from '../hooks/historia/useHistoria';
import usePantallaEncendida from '../hooks/rutas/usePantallaEncendida';

const CAPITULOS = escritos as CapituloEscrito[];
// Lo que ocupa el reproductor abajo, con un poco de aire.
const SOBRE_REPRODUCTOR_PX = 120;
// El texto sube de a poco junto con la voz; un salto más grande que esto se anima.
const PASO_CHICO_PX = 12;

/** La historia del jardín, para leer bajando o para escuchar completa mientras la página avanza sola. */
export default function PaginaHistoria() {
  const { t, i18n } = useTranslation();
  const idioma = idiomaDe(i18n.language);
  const capitulos = useMemo(() => capitulosEn(CAPITULOS, idioma), [idioma]);
  const { disponible, actual, progreso, terminada, sonando, escuchar, pausar, continuar, cerrar } = useHistoria(capitulos, idioma);
  usePantallaEncendida(sonando);
  // La página acompaña al audio hasta que la persona la mueve; tocar el nombre en el reproductor la vuelve a juntar.
  const acompaña = useRef(true);

  /** Deja a la vista el capítulo y, según cuánto se lleva contado, el trozo de texto que toca. */
  const irA = useCallback((indice: number, contado: number) => {
    const capitulo = document.getElementById(`historia-${capitulos[indice].id}`);
    const relato = capitulo?.querySelector('.hi-relato');
    if (!capitulo || !relato) return;
    const inicio = capitulo.getBoundingClientRect().top;
    const oculto = Math.max(0, relato.getBoundingClientRect().bottom - inicio - (window.innerHeight - SOBRE_REPRODUCTOR_PX));
    const falta = inicio + oculto * contado;
    if (Math.abs(falta) < 1) return;
    const suave = Math.abs(falta) > PASO_CHICO_PX && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollBy({ top: falta, behavior: suave ? 'smooth' : 'instant' });
  }, [capitulos]);

  useEffect(() => { if (actual !== null && sonando && acompaña.current) irA(actual, progreso); }, [actual, sonando, progreso, irA]);

  useEffect(() => {
    const soltar = () => { acompaña.current = false; };
    const teclas = new Set(['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'Home', 'End', ' ']);
    const tecla = ({ key, target }: KeyboardEvent) => { if (teclas.has(key) && !(target instanceof HTMLButtonElement)) soltar(); };
    window.addEventListener('wheel', soltar, { passive: true });
    window.addEventListener('touchmove', soltar, { passive: true });
    window.addEventListener('keydown', tecla);
    return () => {
      window.removeEventListener('wheel', soltar);
      window.removeEventListener('touchmove', soltar);
      window.removeEventListener('keydown', tecla);
    };
  }, []);

  function escucharDesde(indice: number) {
    acompaña.current = true;
    if (indice === actual && !terminada) continuar();
    else escuchar(indice);
  }
  const fotos = [{ ...portada, pie: portada.pie[idioma] }, ...capitulos.map(({ foto }) => foto)];
  const principal = actual === null || terminada ? () => escucharDesde(0) : sonando ? pausar : continuar;

  return (
    <article className="historia" data-audio={actual !== null || undefined}>
      <header className="hi-portada">
        <img src={fotoHistoria(portada.archivo)} alt="" fetchPriority="high" style={{ objectPosition: portada.foco }} />
        <Boton as={Link} to="/" variante="vidrio" soloIcono icono={ArrowLeft} aria-label={t('app.nav.inicio')} className="hi-volver vidrio-oscuro" />
        <div className="hi-portada-texto">
          <h1>{t('app.historia.titulo')}</h1>
          <p>{t('app.historia.bajada')}</p>
          {disponible && <Boton tamano="lg" onClick={principal} icono={sonando ? Pause : Headphones} className="bg-white! text-bosque-900! hover:bg-musgo! focus-visible:ring-white! focus-visible:ring-offset-bosque-900!">{t(sonando ? 'app.historia.pausar' : actual !== null && !terminada ? 'app.historia.continuar' : 'app.historia.escuchar')}</Boton>}
          <p className="hi-minutos">{t('app.historia.minutos', { count: minutosDeEscucha(capitulos), capitulos: capitulos.length })}</p>
        </div>
      </header>

      {capitulos.map((capitulo, indice) => (
        <Capitulo key={capitulo.id} capitulo={capitulo} actual={indice === actual} sonando={sonando} onEscuchar={() => escucharDesde(indice)} onPausar={pausar} />
      ))}

      <section aria-labelledby="historia-final" className="hi-final">
        <h2 id="historia-final">{t('app.historia.finTitulo')}</h2>
        <p>{t('app.historia.finTexto')}</p>
        <Boton as={Link} to="/rutas" tamano="lg" className="bg-ambar! text-bosque-900! hover:bg-white! focus-visible:ring-white! focus-visible:ring-offset-bosque-900!">{t('app.historia.finBoton')}</Boton>
        <details className="hi-fuentes">
          <summary>{t('app.historia.fuentes')}</summary>
          <p className="mt-3">{t('app.historia.fotosTexto')}</p>
          <ul>
            {fotos.map((foto) => (
              <li key={foto.archivo}>
                {foto.urlFicha ? <a href={foto.urlFicha} target="_blank" rel="noopener noreferrer">{foto.pie}</a> : foto.pie}{' '}
                {foto.urlLicencia ? <a href={foto.urlLicencia} target="_blank" rel="noopener noreferrer">{creditoFoto(t, foto)}</a> : creditoFoto(t, foto)}
              </li>
            ))}
          </ul>
          <p className="mt-6">{t('app.historia.fuentesTexto')}</p>
          <ul>{fuentes.map(({ titulo, url }) => <li key={url}><a href={url} target="_blank" rel="noopener noreferrer">{titulo}</a></li>)}</ul>
        </details>
      </section>
      <Footer />

      {actual !== null && (
        <Reproductor
          nombre={capitulos[actual].nombre}
          numero={actual + 1}
          total={capitulos.length}
          progreso={progreso}
          sonando={sonando}
          terminada={terminada}
          onAccion={principal}
          onSiguiente={() => escucharDesde(actual + 1)}
          onIr={() => { acompaña.current = true; irA(actual, progreso); }}
          onCerrar={cerrar}
        />
      )}
    </article>
  );
}
