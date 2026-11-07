import { useTranslation } from 'react-i18next';
export default function AlertaWarning({ mensaje }: { mensaje?: string }) {
  const { t } = useTranslation();
  return <div role="alert" className="rounded-2xl bg-copihue-suave p-4 text-copihue">{mensaje || t('app.general.errorCarga')}</div>;
}
