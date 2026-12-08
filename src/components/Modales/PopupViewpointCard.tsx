import { useTranslation } from 'react-i18next';
import ContenidoHito, { type HitoCard } from '../especies/ContenidoHito';
export default function PopupViewpointCard({ info, onIr }: { info: HitoCard; onIr?: () => void }) {
  const { t } = useTranslation();
  return <ContenidoHito info={info} onIr={onIr} textoIr={t('app.irAHito.irMirador')} />;
}
