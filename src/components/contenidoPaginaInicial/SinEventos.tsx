import { useTranslation } from 'react-i18next';

/** Cuenta oficial del jardín, según las noticias de la UACh (diario.uach.cl). */
const INSTAGRAM_JARDIN = 'jardinbotanicouach';

/** Sin eventos cargados: dónde enterarse de los próximos. */
export default function SinEventos() {
  const { t } = useTranslation();
  return (
    <div className="sd-sin-eventos">
      <p className="sd-bajada">{t('app.inicio.sinEventos')} {t('app.inicio.sinEventosRedes')}</p>
      <a href={`https://www.instagram.com/${INSTAGRAM_JARDIN}/`} target="_blank" rel="noopener noreferrer" className="sd-cuenta mov-enlace" translate="no">@{INSTAGRAM_JARDIN}</a>
    </div>
  );
}
