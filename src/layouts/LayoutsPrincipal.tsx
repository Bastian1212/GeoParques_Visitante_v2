import { Outlet, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import BarraNavegacion from '../components/ui/BarraNavegacion.tsx';
import TransicionPagina from '../components/movimiento/TransicionPagina';

export default function LayoutPrincipal() {
  const { t } = useTranslation();
  const { pathname, search } = useLocation();
  const parametros = new URLSearchParams(search);
  const guiando = /^\/mapa(?:\/|$)/.test(pathname)
    && /^[0-9a-f]{24}$/i.test(parametros.get('especie') || '')
    && parametros.get('guiar') === '1';
  const pantallaCompleta = pathname.startsWith('/mapa') || pathname === '/qr';

  return (
    <div className="min-h-screen bg-liquen text-tinta">
      <main className={pantallaCompleta ? '' : 'pb-[calc(108px+env(safe-area-inset-bottom))]'}>
        <TransicionPagina ruta={pathname}><Outlet /></TransicionPagina>
      </main>
      {!guiando && (
        <BarraNavegacion
          etiqueta={t('app.nav.principal')}
          textos={{
            inicio: t('app.nav.inicio'),
            mapa: t('app.nav.mapa'),
            especies: t('app.nav.especies'),
            qr: t('app.nav.escanear'),
          }}
          className="mx-auto max-w-2xl"
        />
      )}
    </div>
  );
}
