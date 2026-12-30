import { Outlet, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import BarraNavegacion from '../components/ui/BarraNavegacion.tsx';
import TransicionPagina from '../components/movimiento/TransicionPagina';
import { esTipoHitoGuiable, validarFichaId } from '../components/Mapa/estadoMapa.ts';

// En el mapa (lg) la barra se centra sobre el área libre: a la derecha del panel de 400 px + 16 px
// de margen, el centro se corre (400 + 16) / 2 = 208 px.
const CENTRO_SOBRE_MAPA = 'lg:left-[calc(50%+208px)]';

// En teléfono la barra baja y se esconde mientras un panel ocupa su lugar: la lista de «Cerca de mí»
// (vuelve al tocar «Detener») y el reproductor de la historia del jardín.
const OCULTA_CON_PANEL = 'max-lg:transition-[translate,opacity,visibility] max-lg:duration-300 motion-reduce:transition-none '
  + 'max-lg:group-has-[[data-tapa-barra]]/app:invisible max-lg:group-has-[[data-tapa-barra]]/app:translate-y-[140%] max-lg:group-has-[[data-tapa-barra]]/app:opacity-0';

export default function LayoutPrincipal() {
  const { t } = useTranslation();
  const { pathname, search } = useLocation();
  const parametros = new URLSearchParams(search);
  const conId = (nombre: string) => validarFichaId(parametros.get(nombre)) !== '';
  // Guía a un árbol, o a un tótem o mirador: su panel ocupa el lugar de la barra.
  const guiando = /^\/mapa(?:\/|$)/.test(pathname)
    && ((conId('especie') && conId('arbol')) || (conId('hito') && esTipoHitoGuiable(parametros.get('tipo'))))
    && parametros.get('guiar') === '1';
  const enMapa = pathname.startsWith('/mapa');
  // Una ruta (detalle y recorrido) ocupa toda la pantalla y lleva sus propios controles.
  const enRuta = /^\/rutas\/[^/]+/.test(pathname);
  const pantallaCompleta = enMapa || enRuta || pathname === '/qr' || pathname === '/sugerencias';
  // Inicio, Especies y la historia abren con una portada que queda bajo la barra; el resto necesita espacio
  // arriba cuando la barra sube al borde superior (lg).
  const conPortada = pathname === '/' || pathname === '/especies' || pathname === '/historia';
  // En iPhone las pantallas sin portada bajan su contenido para no quedar bajo la hora y la isla.
  const espacioBarra = pantallaCompleta ? '' : `pb-[calc(108px+env(safe-area-inset-bottom))] lg:pb-0 ${conPortada ? '' : 'pt-[env(safe-area-inset-top)] lg:pt-24'}`;

  return (
    <div className="group/app min-h-screen bg-liquen text-tinta">
      {/* La app instalada en iPhone muestra la hora en blanco sobre el contenido: este degradado la
          hace legible sobre el mapa o una pantalla clara sin tapar lo que hay detrás. Donde no hay
          zona segura (Android, computador) mide 0 y no se ve.
          Solo existe con la app instalada: en una pestaña de Safari, un elemento fijo en el borde
          superior decide el color de la franja de la hora, y este (transparente) la dejaba blanca. */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-x-0 top-0 z-1260 hidden h-[calc(env(safe-area-inset-top)*1.6)] bg-linear-to-b from-black/60 via-black/35 to-transparent [@media(display-mode:standalone)]:block" />
      <main className={espacioBarra}>
        <TransicionPagina ruta={pathname}><Outlet /></TransicionPagina>
      </main>
      {!guiando && !enRuta && (
        <BarraNavegacion
          etiqueta={t('app.nav.principal')}
          textos={{
            inicio: t('app.nav.inicio'),
            mapa: t('app.nav.mapa'),
            especies: t('app.nav.especies'),
            qr: t('app.nav.escanear'),
          }}
          className={`mx-auto max-w-2xl ${OCULTA_CON_PANEL} ${enMapa ? CENTRO_SOBRE_MAPA : 'lg:left-1/2'}`}
        />
      )}
    </div>
  );
}
