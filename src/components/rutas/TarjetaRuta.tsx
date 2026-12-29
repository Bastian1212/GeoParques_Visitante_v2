import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import type { RutaNarrada } from '../../helpers/rutas/ruta.ts';
import { ChevronRight } from '../ui/iconos.ts';
import FotoSendero from './FotoSendero';
import DatosRuta from './DatosRuta';
import { datosRuta } from './formato.ts';

/**
 * Una ruta en la lista: una foto con su sendero dibujado, el nombre y los datos, sin tarjeta.
 * `destacada` ocupa todo el ancho, con el texto al lado de la foto en computador.
 */
export default function TarjetaRuta({ ruta, indice, destacada }: { ruta: RutaNarrada; indice: number; destacada: boolean }) {
  const { t, i18n } = useTranslation();

  return (
    <Link to={`/rutas/${ruta.id}`} className={`mov-tarjeta group block rounded-3xl focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-bosque-700 ${destacada ? 'lg:grid lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:items-center lg:gap-14' : ''}`}>
      <FotoSendero ruta={ruta} indice={indice} prioritaria={indice === 0} className={`aspect-4/3 sm:aspect-video ${destacada ? 'lg:aspect-4/3' : ''}`} />
      <div className={destacada ? 'mt-4 lg:mt-0' : 'mt-4'}>
        <h2 className={`flex items-start justify-between gap-4 font-display text-[28px] font-bold leading-[1.08] text-tinta font-stretch-75% ${destacada ? 'sm:text-4xl lg:text-5xl lg:leading-[1.02]' : ''}`}>
          <span className="text-balance decoration-2 underline-offset-4 group-hover:underline">{ruta.nombre}</span>
          <ChevronRight aria-hidden="true" size={24} className={`mt-[0.1em] shrink-0 text-bosque-700 ${destacada ? 'lg:hidden' : ''}`} />
        </h2>
        <DatosRuta datos={datosRuta(t, ruta, i18n.language, false)} className="mt-2 text-[15px] text-tinta-suave" />
        {/* En teléfono se omite para comparar las rutas de un vistazo; está completa en el detalle. */}
        {ruta.descripcion && <p className={`mt-3 hidden max-w-prose leading-relaxed text-tinta-suave sm:block ${destacada ? 'lg:mt-5 lg:text-lg' : ''}`}>{ruta.descripcion}</p>}
      </div>
    </Link>
  );
}
