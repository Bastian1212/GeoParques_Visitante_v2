import { useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import ContenidoInicial2 from '../components/ContenidoInicial2';
import TarjetaA from '../components/contenidoPaginaInicial/TarjetaA';
import TarjetaB from '../components/contenidoPaginaInicial/TarjetaB';
import Eventos from '../components/contenidoPaginaInicial/Eventos';
import BloqueCercania from '../components/contenidoPaginaInicial/BloqueCercania';
import EspeciesInicio, { type EspecieInicio } from '../components/contenidoPaginaInicial/EspeciesInicio';
import Traza from '../components/contenidoPaginaInicial/sendero/Traza';
import { dibujoSendero } from '../components/contenidoPaginaInicial/sendero/formaRuta.ts';
import useSendero from '../components/contenidoPaginaInicial/sendero/useSendero.ts';
import '../components/contenidoPaginaInicial/sendero/sendero.css';
import BloqueRutasInicio from '../components/rutas/BloqueRutasInicio';
import Footer from '../components/footer/Footer';
import useFichaArbol from '../hooks/useFichaArboles/useFichaArbol';
import useRutas from '../hooks/rutas/useRutas';
import { Boton } from '../components/ui/index.ts';
import { PenLine } from '../components/ui/iconos.ts';
import jardin1 from '../assets/jardin1.jpg';
import rama from '../assets/ruta-rama.jpg';
// Sin audio, 24 fps y con faststart. No entran al precache de la PWA (ver vite.config.js).
import videoPortadaHorizontal from '../assets/video/portada-otono-horizontal.mp4';
import videoPortadaVertical from '../assets/video/portada-otono-vertical.mp4';

const videoPortada = { horizontal: videoPortadaHorizontal, vertical: videoPortadaVertical };
const MAX_ESPECIES = 8;
const MAX_RUTAS = 3;

interface FichaEspecie {
  _id: string;
  commonName?: string[];
  binomialName?: string;
  images?: string[];
}

/**
 * Inicio: la página es un sendero. Una línea parte en el video de portada, se vuelve el círculo de
 * «Cerca de mí», el camino real de una ruta, serpentea entre las especies, timbra la postal y termina rodeando el logo.
 */
export default function PaginaIncial() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { fichaArbolData } = useFichaArbol();
  const { rutas } = useRutas();
  const raiz = useRef<HTMLDivElement>(null);
  const [rutaId, setRutaId] = useState('');
  // Fotos que fallaron al cargar (ya no existen en su sitio de origen). Inicio muestra solo
  // especies con foto: si una falla, sale de la lista y entra la siguiente con foto.
  const [fotosRotas, setFotosRotas] = useState<ReadonlySet<string>>(() => new Set());
  const descartarFoto = (foto: string) => setFotosRotas((actuales) => new Set(actuales).add(foto));

  const fichas: FichaEspecie[] = Array.isArray(fichaArbolData) ? fichaArbolData : [];
  const especies = fichas.flatMap(({ _id, commonName, binomialName, images }): EspecieInicio[] => {
    const foto = images?.[0];
    const nombre = commonName?.[0] || binomialName;
    return /^[0-9a-f]{24}$/i.test(_id) && nombre && foto && !fotosRotas.has(foto) ? [{ id: _id, nombre, cientifico: binomialName ?? '', foto }] : [];
  }).slice(0, MAX_ESPECIES);

  const rutasVisibles = rutas.slice(0, MAX_RUTAS);
  const elegida = rutasVisibles.find(({ id }) => id === rutaId) ?? rutasVisibles[0];
  const dibujo = useMemo(() => (elegida ? dibujoSendero(elegida) : null), [elegida]);
  useSendero(raiz, dibujo?.forma ?? null);

  return (
    <>
      <div ref={raiz} className="sendero">
        <ContenidoInicial2 video={videoPortada} />
        <BloqueCercania especies={especies} onFotoRota={descartarFoto} onActivar={() => navigate('/mapa', { state: { activarCercania: true } })} />
        {elegida && dibujo && <BloqueRutasInicio rutas={rutasVisibles} elegida={elegida} dibujo={dibujo} onElegir={setRutaId} />}
        {especies.length > 0 && <EspeciesInicio especies={especies} onFotoRota={descartarFoto} />}
        <section aria-labelledby="conoce-inicio" className="sd-conoce">
          <Traza />
          <h2 id="conoce-inicio" className="sd-titulo">{t('app.inicio.conoceMas')}</h2>
          <TarjetaA />
          <TarjetaB />
          <Eventos />
        </section>
        <section aria-labelledby="sugerencia-inicio" className="sd-postal">
          <img src={jardin1} alt="" loading="lazy" decoding="async" className="sd-fondo" />
          <Traza />
          <div className="sd-tarjeta">
            <Traza />
            <div aria-hidden="true" className="sd-estampilla"><span className="estampilla"><img src={rama} alt="" loading="lazy" decoding="async" /></span></div>
            <div className="sd-texto">
              <h2 id="sugerencia-inicio" className="sd-titulo">{t('app.inicio.sugerenciaTitulo')}</h2>
              <p className="sd-bajada">{t('app.inicio.sugerenciaTexto')}</p>
              <Boton as={Link} to="/sugerencias" icono={PenLine} tamano="lg" className="sd-accion sd-boton-oscuro whitespace-nowrap max-[359px]:px-4 max-[359px]:text-base">{t('app.inicio.sugerenciaBoton')}</Boton>
            </div>
          </div>
        </section>
        <Footer />
        <div aria-hidden="true" data-quieto="" className="sd-caminante" />
      </div>
    </>
  );
}
