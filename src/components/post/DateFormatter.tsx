import { useTranslation } from 'react-i18next';
export default function DateFormatter({ dateString }: { dateString: string }) {
  const { i18n } = useTranslation();
  const partes = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(dateString);
  const iso = partes ? `${partes[3]}-${partes[2].padStart(2, '0')}-${partes[1].padStart(2, '0')}` : dateString;
  const formatoIso = /^\d{4}-\d{2}-\d{2}(?:T\d{2}:\d{2}(?::\d{2}(?:\.\d{1,3})?)?(?:Z|[+-]\d{2}:\d{2})?)?$/.test(iso);
  const dia = iso.slice(0, 10);
  const fecha = new Date(`${dia}T12:00:00Z`);
  if (!formatoIso || !Number.isFinite(new Date(iso).getTime()) || !Number.isFinite(fecha.getTime()) || fecha.toISOString().slice(0, 10) !== dia) return <span>{dateString}</span>;
  // La fecha editorial conserva su día aunque el navegador esté en otra zona horaria.
  const texto = new Intl.DateTimeFormat(i18n.language.startsWith('en') ? 'en' : 'es', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(fecha);
  return <time dateTime={iso}>{texto}</time>;
}
