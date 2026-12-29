import { useTranslation } from 'react-i18next';
import { Boton } from '../components/ui/index.ts';
import Revelar from '../components/movimiento/Revelar';
import TarjetaRuta from '../components/rutas/TarjetaRuta';
import useRutas from '../hooks/rutas/useRutas';

/** Lista de rutas narradas. */
export default function PaginaRutas() {
  const { t } = useTranslation();
  const { estado, rutas, reintentar } = useRutas();

  return (
    <div className="mx-auto max-w-6xl px-6 pb-16 pt-[30px] sm:px-8 lg:max-w-[1296px] lg:px-12 lg:pt-14">
      <h1 className="font-display text-[44px] font-bold leading-none text-bosque-900 font-stretch-75% sm:text-[52px] lg:text-[64px]">{t('app.rutas.titulo')}</h1>
      <p className="mt-3 leading-relaxed text-tinta-suave lg:text-lg">{t('app.rutas.bajada')}</p>

      <div className="mt-7 lg:mt-10" aria-live="polite" aria-busy={estado === 'cargando'}>
        {estado === 'cargando' && rutas.length === 0 && <p role="status" className="text-tinta-suave">{t('app.rutas.cargando')}</p>}
        {estado === 'error' && rutas.length === 0 && (
          <div className="rounded-3xl bg-white p-5 shadow-suave">
            <p className="leading-relaxed">{t('app.rutas.error')}</p>
            <Boton variante="secundario" className="mt-4" onClick={reintentar}>{t('app.rutas.reintentar')}</Boton>
          </div>
        )}
        {estado === 'listo' && rutas.length === 0 && <p className="rounded-3xl bg-white p-5 leading-relaxed text-tinta-suave shadow-suave">{t('app.rutas.vacio')}</p>}
        {rutas.length > 0 && (
          <ul className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:gap-x-8 lg:gap-y-14">
            {rutas.map((ruta, i) => {
              // Con un número impar de rutas la primera ocupa todo el ancho: así no queda un hueco.
              const destacada = i === 0 && rutas.length % 2 === 1;
              return <Revelar as="li" key={ruta.id} className={destacada ? 'sm:col-span-2' : ''}><TarjetaRuta ruta={ruta} indice={i} destacada={destacada} /></Revelar>;
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
