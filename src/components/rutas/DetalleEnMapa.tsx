import { useLayoutEffect, useRef, useState, type CSSProperties, type PropsWithChildren } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import type { RutaPreparada } from '../../helpers/rutas/progreso.ts';
import type { Capsula, RutaNarrada } from '../../helpers/rutas/ruta.ts';
import { Boton } from '../ui/index.ts';
import useHojaExtensible from '../ui/useHojaExtensible.ts';
import { ArrowLeft, Play } from '../ui/iconos.ts';
import DatosRuta from './DatosRuta';
import ListaParadas from './ListaParadas';
import MapaRuta from './MapaRuta';
import { datosRuta } from './formato.ts';

interface Props {
  ruta: RutaNarrada;
  preparada: RutaPreparada | null;
  /** Hay espacio al lado del mapa (computador, teléfono acostado): el texto va en un panel. */
  lateral: boolean;
  /** Clases de ese panel: las mismas del recorrido, para que al comenzar no cambie de lugar. */
  panel: string;
  textoComenzar: string;
  onComenzar: () => void;
  onCapsula: (capsula: Capsula) => void;
}

/**
 * Detalle de un sendero para quien viene del mapa: el mapa sigue completo y el texto va en una hoja.
 * En teléfono la hoja asoma lo justo para comenzar y se sube con el dedo.
 */
export default function DetalleEnMapa({ ruta, preparada, lateral, panel, textoComenzar, onComenzar, onCapsula, children }: PropsWithChildren<Props>) {
  const { t, i18n } = useTranslation();
  const [miradaId, setMiradaId] = useState<string | null>(null);
  // Alto de lo que asoma (título, datos y botón): cambia con el largo del nombre y el tamaño de letra.
  const [asomo, setAsomo] = useState(0);
  const marco = useRef<HTMLDivElement>(null);
  const hoja = useRef<HTMLDivElement>(null);
  const cabecera = useRef<HTMLDivElement>(null);
  const pie = useRef<HTMLDivElement>(null);
  const { arriba, alternar, arrastre } = useHojaExtensible(hoja, () => (marco.current?.clientHeight ?? 0) - asomo);

  useLayoutEffect(() => {
    if (!cabecera.current || !pie.current) return undefined;
    const partes = [cabecera.current, pie.current];
    const medir = () => setAsomo(partes.reduce((alto, { offsetHeight }) => alto + offsetHeight, 0));
    medir();
    const observador = new ResizeObserver(medir);
    partes.forEach((parte) => observador.observe(parte));
    return () => observador.disconnect();
  }, []);

  return (
    <div className="fixed inset-0" style={{ '--asomo': `${asomo}px` } as CSSProperties}>
      {/* El crédito del mapa va sobre la hoja: si no, quedaría tapado. */}
      <div className="absolute inset-0 isolate [&_.leaflet-bottom]:bottom-(--asomo)! lateral:[&_.leaflet-bottom]:bottom-0!">
        {preparada && asomo > 0 && <MapaRuta preparada={preparada} proximaId={miradaId} margen={lateral ? [0, 0] : [64, asomo]} conPanel={lateral} className="h-full w-full" />}
      </div>
      <Link
        to={`/mapa?sendero=${ruta.id}`}
        aria-label={t('app.rutas.volverMapa')}
        className="mov-control absolute left-4 top-[calc(env(safe-area-inset-top)+16px)] z-20 grid h-11 w-11 place-items-center rounded-full bg-white text-tinta shadow-flotante focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-bosque-700 focus-visible:ring-offset-2 lateral:left-[calc(env(safe-area-inset-left)+28px)] lateral:top-7 lateral:bg-liquen lateral:shadow-none"
      >
        <ArrowLeft aria-hidden="true" size={20} />
      </Link>

      <div ref={marco} className={`pointer-events-none absolute inset-x-0 bottom-0 top-[calc(env(safe-area-inset-top)+76px)] z-10 mx-auto max-w-xl overflow-hidden rounded-t-3xl lateral:pointer-events-auto lateral:mx-0 lateral:max-w-none lateral:rounded-3xl lateral:bg-white lateral:shadow-flotante ${panel}`}>
        {/* Con el teléfono acostado no hay alto para dejar fijo el nombre: se desplaza todo junto. */}
        <div
          ref={hoja}
          style={lateral ? undefined : { transform: arriba ? 'translateY(0px)' : 'translateY(calc(100% - var(--asomo)))' }}
          className="pointer-events-auto absolute inset-0 flex flex-col rounded-t-3xl bg-white transition-transform duration-300 ease-(--mov-curva-salida) motion-reduce:transition-none lateral:top-16 lateral:rounded-none lateral:[@media(max-height:480px)]:block lateral:[@media(max-height:480px)]:overflow-y-auto"
        >
          <div ref={cabecera} {...(lateral ? {} : arrastre)} className="relative z-10 shrink-0 touch-none rounded-t-3xl bg-white px-6 pb-1 after:pointer-events-none after:absolute after:inset-x-0 after:top-full after:h-5 after:bg-linear-to-b after:from-white after:to-transparent lateral:touch-auto lateral:rounded-none lateral:[@media(max-height:480px)]:after:hidden">
            <button type="button" aria-expanded={arriba} aria-label={t('app.rutas.listaParadas')} onClick={alternar} className="group mx-auto grid h-7 w-20 place-items-center focus-visible:outline-hidden lateral:hidden">
              <span className="h-1 w-9 rounded-full bg-borde group-focus-visible:ring-2 group-focus-visible:ring-bosque-700 group-focus-visible:ring-offset-2" />
            </button>
            <h1 className="text-balance font-display text-[28px] font-bold leading-[1.05] font-stretch-75% lateral:pt-3 lateral:text-[34px]">{ruta.nombre}</h1>
            <DatosRuta datos={datosRuta(t, ruta, i18n.language)} className="mt-2 text-[15px] text-tinta-suave" />
          </div>
          {/* Con la hoja asomada la lista queda fuera de la pantalla: `inert` evita llegar a ella con el teclado. */}
          <div inert={!lateral && !arriba} className="min-h-0 flex-1 scroll-pb-36 overflow-y-auto overscroll-contain px-6 pb-[calc(132px+env(safe-area-inset-bottom))] pt-5 [scrollbar-width:none] lateral:[@media(max-height:480px)]:overflow-visible">
            {ruta.descripcion && <p className="leading-relaxed text-tinta-suave">{ruta.descripcion}</p>}
            <ListaParadas ruta={ruta} preparada={preparada} onMirar={setMiradaId} onCapsula={onCapsula} className="mt-8" />
          </div>
        </div>
        <div ref={pie} {...(lateral ? {} : arrastre)} className="pointer-events-auto absolute inset-x-0 bottom-0 z-10 touch-none bg-linear-to-t from-white from-75% to-transparent px-6 pb-[calc(16px+env(safe-area-inset-bottom))] pt-5 text-center lateral:touch-auto">
          <Boton icono={Play} tamano="lg" className="w-full" onClick={onComenzar}>{textoComenzar}</Boton>
          <p className="mt-2 text-sm text-tinta-suave">{t('app.rutas.notaComenzar')}</p>
        </div>
      </div>
      {children}
    </div>
  );
}
