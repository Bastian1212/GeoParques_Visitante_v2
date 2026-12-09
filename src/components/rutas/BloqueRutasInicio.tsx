import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Boton } from '../ui/index.ts';
import { Headphones } from '../ui/iconos.ts';
import useRutas from '../../hooks/rutas/useRutas';
import TrazoRuta from './TrazoRuta';

/** Invitación a las rutas narradas en Inicio. Si no hay rutas válidas no se muestra. */
export default function BloqueRutasInicio() {
  const { t } = useTranslation();
  const { rutas } = useRutas();
  if (rutas.length === 0) return null;

  return (
    <section aria-labelledby="rutas-inicio" className="rounded-3xl bg-musgo p-6 sm:p-8 lg:grid lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center lg:gap-10 lg:p-10">
      <div className="max-w-md">
        <div className="flex items-start justify-between gap-4">
          <Headphones aria-hidden="true" size={24} className="text-bosque-700" />
          {/* En teléfono, la forma de una ruta como ilustración; en computador van tres a la derecha. */}
          <TrazoRuta ruta={rutas[0]} className="-mr-2 -mt-2 h-20 w-20 shrink-0 lg:hidden" />
        </div>
        <h2 id="rutas-inicio" className="mt-3 font-display text-[32px] font-bold leading-[1.02] text-bosque-900 font-stretch-75% lg:text-[40px]">{t('app.rutas.inicio.titulo')}</h2>
        <p className="mt-3 leading-relaxed text-tinta-suave">{t('app.rutas.inicio.texto')}</p>
        <Boton as={Link} to="/rutas" className="mt-6">{t('app.rutas.inicio.boton')}</Boton>
      </div>
      <div aria-hidden="true" className="hidden gap-2 lg:flex">
        {rutas.slice(0, 3).map((ruta) => <TrazoRuta key={ruta.id} ruta={ruta} className="h-28 w-28 lg:h-36 lg:w-36" />)}
      </div>
    </section>
  );
}
