import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import Cookies from 'js-cookie';
import ContenidoInicial2 from '../components/ContenidoInicial2';
import TarjetaA from '../components/contenidoPaginaInicial/TarjetaA';
import TarjetaB from '../components/contenidoPaginaInicial/TarjetaB';
import Eventos from '../components/contenidoPaginaInicial/Eventos';
import Footer from '../components/footer/Footer';
import Revelar from '../components/movimiento/Revelar';
import ModalEncuestaInicial from '../components/Modales/ModalEncuestaInicial';
import ModalPruebasDeUsabilidad from '../components/Modales/ModalPruebasDeUsabilidad';
import useFichaArbol from '../hooks/useFichaArboles/useFichaArbol';
import { Boton } from '../components/ui/index.ts';
import { ChevronRight, Leaf, MessageSquare, Radio } from '../components/ui/iconos.ts';
import { CONFIG_GEO } from '../helpers/geo/config.ts';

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
  const [encuestaSolicitada, setEncuestaSolicitada] = useState(false);
  const encuestaPendiente = Cookies.get('encuestaInicialActivate') !== 'true';

  function abrirEncuesta() {
    setEncuestaSolicitada(true);
    const dialogo = document.getElementById('my_modal_4');
    if (dialogo instanceof HTMLDialogElement && !dialogo.open) dialogo.showModal();
  }

  return (
    <div className="overflow-x-clip bg-liquen">
      <ContenidoInicial2 />
      <div className="relative z-10 -mt-7 rounded-t-[28px] bg-liquen pt-7">
        <div className="mx-auto max-w-6xl space-y-10 px-6 sm:px-8">
          <section className="relative isolate overflow-hidden rounded-3xl bg-musgo p-6 sm:p-8" aria-labelledby="cerca-inicio">
            <div aria-hidden="true" className="pointer-events-none absolute -right-20 -top-16 -z-10 h-64 w-64 rounded-full border border-bosque-700/15 p-7"><div className="h-full w-full rounded-full border border-bosque-700/15 p-7"><div className="h-full w-full rounded-full border border-bosque-700/15" /></div></div>
            <Radio aria-hidden="true" size={26} className="mb-4 text-bosque-700" />
            <h2 id="cerca-inicio" className="max-w-xs font-display text-4xl font-bold leading-[1.02] text-bosque-900 [font-stretch:75%]">{t('app.inicio.cercaTitulo')}</h2>
            <p className="mb-5 mt-3 max-w-md leading-relaxed text-tinta-suave">{t('app.inicio.cercaTexto', { radio: CONFIG_GEO.radioEntradaM })}</p>
            <Boton icono={Radio} onClick={() => navigate('/mapa', { state: { activarCercania: true } })} className="mov-enlace h-auto min-h-12 py-3 text-left">{t('app.inicio.cercaBoton')}</Boton>
          </section>
          <Revelar as="section" aria-labelledby="especies-inicio">
            <div className="flex items-center justify-between gap-3"><h2 id="especies-inicio" className="font-display text-[32px] font-bold leading-tight [font-stretch:75%]">{t('app.inicio.especiesTitulo')}</h2><Link to="/especies" className="mov-enlace inline-flex min-h-11 shrink-0 items-center gap-1 text-sm font-bold text-bosque-700">{t('app.inicio.verTodas')}<ChevronRight size={16} aria-hidden="true" /></Link></div>
            <ul className="-mx-6 mt-5 flex snap-x snap-mandatory gap-4 overflow-x-auto px-6 pb-3 sm:-mx-8 sm:px-8">
              {especies.filter((especie) => /^[0-9a-f]{24}$/i.test(especie._id)).slice(0, 8).map((especie) => {
                const nombre = especie.commonName?.[0] || especie.binomialName || '';
                const imagen = especie.images?.[0];
                return (
                  <li key={especie._id} className="w-[156px] shrink-0 snap-start">
                    <Link to={`/mapa/ficha-arbol/${especie._id}`} className="mov-tarjeta block rounded-2xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-bosque-700">
                      <span className="relative grid h-40 place-items-center overflow-hidden rounded-2xl bg-musgo text-bosque-700"><Leaf size={32} aria-hidden="true" />{imagen && <img src={imagen} alt={t('app.ficha.foto', { nombre })} loading="lazy" className="absolute inset-0 h-full w-full object-cover" onError={(evento) => { evento.currentTarget.hidden = true; }} />}</span>
                      <h3 className="mt-3 font-display text-xl font-bold leading-tight [font-stretch:75%]">{nombre}</h3><p className="mt-1 text-sm italic leading-snug text-tinta-suave">{especie.binomialName}</p>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </Revelar>
          <Revelar as="section" aria-labelledby="conoce-inicio"><h2 id="conoce-inicio" className="font-display text-[32px] font-bold [font-stretch:75%]">{t('app.inicio.conoceMas')}</h2><div className="mt-2 divide-y divide-borde"><TarjetaA /><TarjetaB /></div></Revelar>
          <Eventos />
          <Revelar as="section" className="rounded-3xl bg-bosque-900 p-6 text-white sm:p-8" aria-labelledby="sugerencia-inicio">
            <MessageSquare aria-hidden="true" size={26} className="mb-5 text-musgo" />
            <h2 id="sugerencia-inicio" className="max-w-sm font-display text-4xl font-bold leading-tight [font-stretch:75%]">{t('app.inicio.sugerenciaTitulo')}</h2>
            <p className="mb-6 mt-3 max-w-md leading-relaxed text-white/85">{t('app.inicio.sugerenciaTexto')}</p>
            <Boton as={Link} to="/sugerencias" variante="secundario" icono={MessageSquare} className="mov-enlace">{t('app.inicio.sugerenciaBoton')}</Boton>
            {encuestaPendiente && <button type="button" onClick={abrirEncuesta} className="mov-enlace mt-4 block min-h-11 text-sm underline underline-offset-4">{t('app.inicio.encuesta')}</button>}
          </Revelar>
        </div>
        <Footer />
      </div>
      {encuestaSolicitada && <><ModalEncuestaInicial /><ModalPruebasDeUsabilidad /></>}
    </div>
  );
}
