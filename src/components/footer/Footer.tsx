import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Leaf } from '../ui/iconos.ts';
import Revelar from '../movimiento/Revelar';

export default function Footer() {
  const { t } = useTranslation();
  return (
    <Revelar as="footer" className="mx-auto max-w-6xl px-6 pb-8 pt-10 text-tinta-suave sm:px-8 lg:max-w-[1296px] lg:px-12 lg:pb-12">
      <Leaf aria-hidden="true" size={28} className="mb-3 text-bosque-700" />
      <p className="max-w-xs text-sm leading-relaxed">{t('app.inicio.pie')}</p>
      <div className="mt-4 flex flex-wrap gap-x-5 gap-y-1 text-sm">
        <Link to="/mapa" className="mov-enlace inline-flex min-h-11 items-center underline underline-offset-4">{t('app.nav.mapa')}</Link>
        <Link to="/especies" className="mov-enlace inline-flex min-h-11 items-center underline underline-offset-4">{t('app.nav.especies')}</Link>
        <Link to="/sugerencias" className="mov-enlace inline-flex min-h-11 items-center underline underline-offset-4">{t('app.inicio.sugerenciaBoton')}</Link>
      </div>
    </Revelar>
  );
}
