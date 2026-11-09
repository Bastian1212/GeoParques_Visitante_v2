import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import Revelar from '../movimiento/Revelar';

// Silueta de un solo color del logo (la misma del ícono de Safari). Se usa como máscara: toma el
// color del texto, sin fondo, en vez del PNG de color que trae un cuadrado blanco.
const SILUETA_LOGO = 'url(/safari-pinned-tab.svg) center / contain no-repeat';

export default function Footer() {
  const { t } = useTranslation();
  return (
    <Revelar as="footer" className="mx-auto max-w-6xl px-6 pb-8 pt-10 text-tinta-suave sm:px-8 lg:max-w-[1296px] lg:px-12 lg:pb-12">
      {/* El texto del pie ya nombra a GeoParques, así que el logo es decorativo. */}
      <div className="flex items-center gap-3">
        <span aria-hidden="true" className="h-10 w-10 shrink-0 bg-current" style={{ mask: SILUETA_LOGO, WebkitMask: SILUETA_LOGO }} />
        <p className="max-w-xs text-sm leading-relaxed">{t('app.inicio.pie')}</p>
      </div>
      <div className="mt-4 flex flex-wrap gap-x-5 gap-y-1 text-sm">
        <Link to="/mapa" className="mov-enlace inline-flex min-h-11 items-center underline underline-offset-4">{t('app.nav.mapa')}</Link>
        <Link to="/especies" className="mov-enlace inline-flex min-h-11 items-center underline underline-offset-4">{t('app.nav.especies')}</Link>
        <Link to="/sugerencias" className="mov-enlace inline-flex min-h-11 items-center underline underline-offset-4">{t('app.inicio.sugerenciaBoton')}</Link>
      </div>
    </Revelar>
  );
}
