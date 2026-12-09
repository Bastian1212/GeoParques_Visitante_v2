import { useTranslation } from 'react-i18next';
import { Boton } from '../components/ui/index.ts';
import TarjetaRuta from '../components/rutas/TarjetaRuta';
import useRutas from '../hooks/rutas/useRutas';

/** Lista de rutas narradas. */
export default function PaginaRutas() {
  const { t } = useTranslation();
  const { estado, rutas, reintentar } = useRutas();

  return (
    <div className="mx-auto max-w-2xl px-5 pb-10 pt-[30px] sm:px-8">
      <h1 className="font-display text-2xl font-semibold tracking-[-0.01em] text-bosque-900">{t('app.rutas.titulo')}</h1>
      <p className="mt-1 text-sm text-[#5B6A61]">{t('app.rutas.bajada')}</p>

      <div className="mt-5" aria-live="polite" aria-busy={estado === 'cargando'}>
        {estado === 'cargando' && rutas.length === 0 && <p role="status" className="text-tinta-suave">{t('app.rutas.cargando')}</p>}
        {estado === 'error' && rutas.length === 0 && (
          <div className="rounded-3xl bg-white p-5 shadow-suave">
            <p className="leading-relaxed">{t('app.rutas.error')}</p>
            <Boton variante="secundario" className="mt-4" onClick={reintentar}>{t('app.rutas.reintentar')}</Boton>
          </div>
        )}
        {estado === 'listo' && rutas.length === 0 && <p className="rounded-3xl bg-white p-5 leading-relaxed text-tinta-suave shadow-suave">{t('app.rutas.vacio')}</p>}
        {rutas.length > 0 && (
          <ul className="grid gap-[22px] sm:grid-cols-2">
            {rutas.map((ruta) => <li key={ruta.id}><TarjetaRuta ruta={ruta} /></li>)}
          </ul>
        )}
      </div>
    </div>
  );
}
