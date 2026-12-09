import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import ContenidoInicial2 from '../components/ContenidoInicial2';
import TarjetaA from '../components/contenidoPaginaInicial/TarjetaA';
import TarjetaB from '../components/contenidoPaginaInicial/TarjetaB';
import Eventos from '../components/contenidoPaginaInicial/Eventos';
import BloqueCercania from '../components/contenidoPaginaInicial/BloqueCercania';
import BloqueRutasInicio from '../components/rutas/BloqueRutasInicio';
import Footer from '../components/footer/Footer';
import Revelar from '../components/movimiento/Revelar';
import useFichaArbol from '../hooks/useFichaArboles/useFichaArbol';
import { Boton } from '../components/ui/index.ts';
import { ChevronRight, Leaf, PenLine } from '../components/ui/iconos.ts';
import jardin1 from '../assets/jardin1.jpg';
// Sin audio, 24 fps y con faststart. No entran al precache de la PWA (ver vite.config.js).
import videoPortadaHorizontal from '../assets/video/portada-otono-horizontal.mp4';
import videoPortadaVertical from '../assets/video/portada-otono-vertical.mp4';

const videoPortada = { horizontal: videoPortadaHorizontal, vertical: videoPortadaVertical };
const LOGO = '/splash_screens/icon.png';

interface EspecieInicio {
  _id: string;
  commonName?: string[];
  binomialName?: string;
  images?: string[];
}

export default function PaginaIncial() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { fichaArbolData } = useFichaArbol();
  const especies: EspecieInicio[] = Array.isArray(fichaArbolData) ? fichaArbolData : [];
  // Fotos que fallaron al cargar (ya no existen en su sitio de origen). Inicio muestra solo
  // especies con foto: si una falla, sale de la fila y entra la siguiente con foto.
  const [fotosRotas, setFotosRotas] = useState<ReadonlySet<string>>(() => new Set());
  const conFoto = especies
    .filter((especie) => /^[0-9a-f]{24}$/i.test(especie._id) && especie.images?.[0] && !fotosRotas.has(especie.images[0]))
    .slice(0, 8);

  return (
    <div className="overflow-x-clip bg-liquen">
      <ContenidoInicial2 video={videoPortada} />
      <div className="relative z-10 -mt-7 rounded-t-[28px] bg-liquen pt-7">
        <div className="mx-auto max-w-6xl space-y-10 px-6 sm:px-8 lg:max-w-[1296px] lg:space-y-[72px] lg:px-12 lg:pt-6">
          <BloqueCercania
            nombres={especies.map((especie) => especie.commonName?.[0] || '').filter(Boolean).slice(0, 3)}
            onActivar={() => navigate('/mapa', { state: { activarCercania: true } })}
          />
          <BloqueRutasInicio />
          <Revelar as="section" aria-labelledby="especies-inicio">
            <div className="flex items-center justify-between gap-3"><h2 id="especies-inicio" className="font-display text-[32px] font-bold leading-tight font-stretch-75%">{t('app.inicio.especiesTitulo')}</h2><Link to="/especies" className="mov-enlace inline-flex min-h-11 shrink-0 items-center gap-1 text-sm font-bold text-bosque-700">{t('app.inicio.verTodas')}<ChevronRight size={16} aria-hidden="true" /></Link></div>
            {/* En teléfono es un carrusel horizontal; en computador, una fila de cinco. */}
            {conFoto.length > 0 && <ul className="-mx-6 mt-5 flex snap-x snap-mandatory gap-4 overflow-x-auto px-6 pb-3 sm:-mx-8 sm:px-8 lg:mx-0 lg:grid lg:grid-cols-5 lg:gap-5 lg:overflow-visible lg:px-0 lg:pb-0">
              {conFoto.map((especie, indice) => {
                const nombre = especie.commonName?.[0] || especie.binomialName || '';
                const imagen = especie.images?.[0] ?? '';
                return (
                  <li key={especie._id} data-escalon className={`w-[156px] shrink-0 snap-start lg:w-auto ${indice >= 5 ? 'lg:hidden' : ''}`}>
                    <Link to={`/mapa/ficha-arbol/${especie._id}`} className="mov-tarjeta block rounded-2xl focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-bosque-700">
                      {/* Las cinco primeras cargan de inmediato para descartar pronto las rotas. */}
                      <span className="relative grid h-40 place-items-center overflow-hidden rounded-2xl bg-musgo text-bosque-700 lg:h-60"><Leaf size={32} aria-hidden="true" /><img src={imagen} alt={t('app.ficha.foto', { nombre })} loading={indice < 5 ? 'eager' : 'lazy'} className="mov-foto absolute inset-0 h-full w-full object-cover" onError={() => setFotosRotas((actuales) => new Set(actuales).add(imagen))} /></span>
                      <h3 className="mt-3 font-display text-xl font-bold leading-tight font-stretch-75%">{nombre}</h3><p className="mt-1 text-sm italic leading-snug text-tinta-suave">{especie.binomialName}</p>
                    </Link>
                  </li>
                );
              })}
            </ul>}
          </Revelar>
          {/* «Conoce más» y los eventos van uno bajo el otro en teléfono y lado a lado en computador. */}
          <div className="space-y-10 lg:grid lg:grid-cols-2 lg:gap-16 lg:space-y-0">
            <Revelar as="section" aria-labelledby="conoce-inicio"><h2 id="conoce-inicio" className="font-display text-[32px] font-bold font-stretch-75%">{t('app.inicio.conoceMas')}</h2><div className="mt-2 divide-y divide-borde"><TarjetaA /><TarjetaB /></div></Revelar>
            <Eventos />
          </div>
          {/* Postal desde el jardín: el frente es una foto y el reverso lleva el mensaje, la
              estampilla y el destinatario. Las líneas del destinatario dicen quién lee la sugerencia. */}
          <Revelar as="section" aria-labelledby="sugerencia-inicio" className="overflow-hidden rounded-2xl border border-borde bg-white lg:grid lg:min-h-[340px] lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
            {/* En computador la foto llena su columna sin fijar la altura: la marca el reverso. */}
            <div className="relative aspect-video lg:aspect-auto"><img src={jardin1} alt="" loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover" /></div>
            <div className="p-6 sm:p-8 lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,0.85fr)] lg:grid-rows-[auto_auto_1fr] lg:gap-x-10 lg:p-10">
              <div className="flex items-start justify-between gap-4 lg:col-start-1">
                <h2 id="sugerencia-inicio" data-escalon className="font-display text-4xl font-bold leading-[1.05] font-stretch-75% lg:text-[44px]">{t('app.inicio.sugerenciaTitulo')}</h2>
                <Estampilla className="grid lg:hidden" />
              </div>
              <p data-escalon className="mt-3 max-w-sm leading-relaxed text-tinta-suave lg:col-start-1">{t('app.inicio.sugerenciaTexto')}</p>
              <div data-escalon className="mt-6 flex flex-col lg:col-start-2 lg:row-span-3 lg:row-start-1 lg:mt-0 lg:border-l lg:border-borde lg:pl-10">
                <Estampilla className="mb-6 hidden self-end lg:grid" />
                <p className="lg:mt-auto"><span className="block border-b border-borde pb-2">{t('app.inicio.sugerenciaPara')}</span><span className="block border-b border-borde pb-2 pt-4">Valdivia, Chile</span></p>
              </div>
              <Boton as={Link} to="/sugerencias" icono={PenLine} className="mov-enlace mt-8 w-full sm:w-auto lg:col-start-1 lg:row-start-3 lg:self-end lg:justify-self-start">{t('app.inicio.sugerenciaBoton')}</Boton>
            </div>
          </Revelar>
        </div>
        <Footer />
      </div>
    </div>
  );
}

/** Estampilla de la postal: el logo sobre papel verde con borde dentado (utilidad `estampilla`). */
function Estampilla({ className }: { className: string }) {
  return (
    <span aria-hidden="true" className={`estampilla h-[76px] w-16 shrink-0 place-items-center bg-bosque-700 ${className}`}>
      <span className="grid h-11 w-11 place-items-center overflow-hidden rounded-full bg-white"><img src={LOGO} alt="" className="h-full w-full scale-110 object-contain" /></span>
    </span>
  );
}
