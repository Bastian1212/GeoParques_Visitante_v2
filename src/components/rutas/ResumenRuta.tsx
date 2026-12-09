import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Boton } from '../ui/index.ts';
import type { RutaNarrada } from '../../helpers/rutas/ruta.ts';
import DatosRuta from './DatosRuta.tsx';
import { largoRuta } from './formato.ts';

interface Props { ruta: RutaNarrada; escuchadas: number; minutos: number; onSalir: () => void }

/** Cierre de la ruta: cuánto se recorrió y adónde seguir. */
export default function ResumenRuta({ ruta, escuchadas, minutos, onSalir }: Props) {
  const { t, i18n } = useTranslation();
  const datos = [
    t('app.rutas.guia.progreso', { visitadas: escuchadas, total: ruta.paradas.length }),
    largoRuta(t, ruta.largoM, i18n.language),
    t('app.rutas.minutos', { count: Math.max(1, minutos) }),
  ];
  return (
    <section aria-labelledby="ruta-completada" className="pointer-events-auto rounded-t-[22px] bg-white px-5 pb-[calc(env(safe-area-inset-bottom)+20px)] pt-5 shadow-[0_-6px_24px_rgba(22,58,42,0.08)]">
      <h2 id="ruta-completada" tabIndex={-1} className="text-[12.5px] text-[#5B6A61] outline-hidden">{t('app.rutas.final.titulo')}</h2>
      <p className="mt-0.5 font-display text-xl font-semibold leading-tight tracking-[-0.01em] text-bosque-900">{ruta.nombre}</p>
      <DatosRuta datos={datos} className="mt-2 text-sm text-[#3D4C43]" />
      <Boton as={Link} to="/rutas" onClick={onSalir} className="mt-5 w-full">{t('app.rutas.final.otras')}</Boton>
      <Link
        to="/"
        onClick={onSalir}
        className="mov-enlace mt-1 flex min-h-11 items-center justify-center rounded-md text-sm font-bold text-bosque-700 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-bosque-700"
      >
        {t('app.rutas.final.inicio')}
      </Link>
    </section>
  );
}
