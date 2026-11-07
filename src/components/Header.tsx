import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
export default function Header() {
  const { t } = useTranslation();
  return <header className="bg-bosque-900 p-5 text-white"><Link to="/" className="font-display text-2xl font-bold">GeoParques</Link><nav aria-label={t('app.nav.principal')} className="mt-4 flex flex-wrap gap-5">{[['/', 'inicio'], ['/mapa', 'mapa'], ['/especies', 'especies'], ['/qr', 'escanear']].map(([ruta, clave]) => <Link key={ruta} to={ruta}>{t(`app.nav.${clave}`)}</Link>)}</nav></header>;
}
