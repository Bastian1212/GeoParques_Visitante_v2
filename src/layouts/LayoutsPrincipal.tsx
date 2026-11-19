import { Outlet, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import BarraNavegacion from '../components/ui/BarraNavegacion.tsx';
import TransicionPagina from '../components/movimiento/TransicionPagina';

// En el mapa (lg) la barra se centra sobre el área libre: a la derecha del panel de 400 px + 16 px
// de margen, el centro se corre (400 + 16) / 2 = 208 px.
const CENTRO_SOBRE_MAPA = 'lg:left-[calc(50%+208px)]';

export default function LayoutPrincipal() {
  const { t } = useTranslation();
  const { pathname, search } = useLocation();
  const parametros = new URLSearchParams(search);
  const guiando = /^\/mapa(?:\/|$)/.test(pathname)
    && /^[0-9a-f]{24}$/i.test(parametros.get('especie') || '')
    && /^[0-9a-f]{24}$/i.test(parametros.get('arbol') || '')
    && parametros.get('guiar') === '1';
  const enMapa = pathname.startsWith('/mapa');
  const pantallaCompleta = enMapa || pathname === '/qr';
  // Inicio y Especies abren con una portada que queda bajo la barra; el resto necesita espacio
  // arriba cuando la barra sube al borde superior (lg).
  const conPortada = pathname === '/' || pathname === '/especies';
  const espacioBarra = pantallaCompleta ? '' : `pb-[calc(108px+env(safe-area-inset-bottom))] lg:pb-0 ${conPortada ? '' : 'lg:pt-24'}`;

  return (
    <div className="min-h-screen bg-liquen text-tinta">
      <main className={espacioBarra}>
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
          className={`mx-auto max-w-2xl ${enMapa ? CENTRO_SOBRE_MAPA : 'lg:left-1/2'}`}
        />
      )}
    </div>
  );
}
