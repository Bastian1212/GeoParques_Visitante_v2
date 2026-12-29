import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Boton } from '../ui/index.ts';
import { Headphones } from '../ui/iconos.ts';
import { partesNombre } from '../../helpers/rutas/nombre.ts';
import type { ParadaRuta, RutaNarrada } from '../../helpers/rutas/ruta.ts';
import DatosRuta from './DatosRuta.tsx';
import FotoSendero from './FotoSendero';
import { largoRuta } from './formato.ts';

interface Props {
  ruta: RutaNarrada;
  indice: number;
  /** Paradas que quedaron sin escuchar (entró a mitad de ruta o se saltó alguna). */
  faltan: ParadaRuta[];
  onEscuchar: (parada: ParadaRuta) => void;
  escuchadas: number;
  minutos: number;
  /** Metros caminados por el sendero; null si escuchó todo sin ubicación. */
  caminadoM: number | null;
  onSalir: () => void;
}

/** Cierre de la ruta: el sendero completo se dibuja, cuánto se recorrió y adónde seguir. */
export default function ResumenRuta({ ruta, indice, faltan, onEscuchar, escuchadas, minutos, caminadoM, onSalir }: Props) {
  const { t, i18n } = useTranslation();
  const datos = [
    t('app.rutas.guia.progreso', { visitadas: escuchadas, total: ruta.paradas.length }),
    ...(caminadoM === null ? [] : [largoRuta(t, caminadoM, i18n.language)]),
    t('app.rutas.minutos', { count: Math.max(1, minutos) }),
  ];
  return (
    <section aria-labelledby="ruta-completada" className="pointer-events-auto max-h-[88svh] overflow-y-auto rounded-t-[32px] bg-white p-2 pb-[calc(env(safe-area-inset-bottom)+20px)] shadow-flotante lateral:max-h-full lateral:rounded-[32px]">
      {/* `data-revelar` pone en marcha el dibujo del sendero (ver estilos.css). */}
      <div data-revelar="visible"><FotoSendero ruta={ruta} indice={indice} prioritaria className="aspect-video lateral:aspect-4/3 [@media(max-height:480px)]:aspect-21/9" /></div>
      <div className="px-4 pt-5">
        <h2 id="ruta-completada" tabIndex={-1} className="font-display text-[40px] font-bold leading-none text-bosque-900 outline-hidden font-stretch-75%">{t(faltan.length ? 'app.rutas.final.tituloParcial' : 'app.rutas.final.titulo')}</h2>
        <p className="mt-2 text-lg leading-snug text-tinta">{ruta.nombre}</p>
        <DatosRuta datos={datos} className="mt-1.5 text-[15px] text-tinta-suave" />
        {faltan.length > 0 && (
          <div className="mt-5">
            <p className="text-[15px] font-bold text-tinta">{t('app.rutas.final.faltan', { count: faltan.length })}</p>
            <ul className="mt-2 flex flex-wrap gap-2">
              {faltan.map((parada) => (
                <li key={parada.id}>
                  <button type="button" onClick={() => onEscuchar(parada)} className="mov-control flex min-h-11 items-center gap-2 rounded-full bg-musgo px-4 text-left text-[15px] font-bold text-bosque-700 hover:bg-bosque-700 hover:text-white focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-bosque-700 focus-visible:ring-offset-2">
                    <Headphones aria-hidden="true" size={17} className="shrink-0" />{partesNombre(parada.nombre).titulo}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
        <Boton as={Link} to="/rutas" tamano="lg" onClick={onSalir} className="mt-5 w-full">{t('app.rutas.final.otras')}</Boton>
        <Link
          to="/"
          onClick={onSalir}
          className="mov-enlace mt-1 flex min-h-12 items-center justify-center rounded-md font-bold text-bosque-700 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-bosque-700"
        >
          {t('app.rutas.final.inicio')}
        </Link>
      </div>
    </section>
  );
}
