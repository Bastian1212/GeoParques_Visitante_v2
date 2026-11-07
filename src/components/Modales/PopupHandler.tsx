import { useTranslation } from 'react-i18next';
import { HojaInferior } from '../ui';
import PopupTreeCard from './PopupTreeCard';
import PopupInfoCard from './PopupInfoCard';
import PopupTotemCard from './PopupTotemCard';
import PopupViewpointCard from './PopupViewpointCard';
import { nombreEspecie, type SpeciesCard } from '../../helpers/especies/filtros';
import type { HitoCard, TotemInfo } from '../especies/ContenidoHito';
type PopupProps = { type: string; info: SpeciesCard | HitoCard | TotemInfo | null; closePopup: () => void; isOpen?: boolean };
export default function PopupHandler({ type, info, closePopup }: PopupProps) {
  const { t } = useTranslation();
  if (!info) return null;
  const esArbol = type === 'TreeCard';
  const titulo = esArbol ? nombreEspecie(info as SpeciesCard) : (info as HitoCard).name || t('app.hito.informacion');
  return <HojaInferior abierta onCerrar={closePopup} titulo={<span className="sr-only">{titulo}</span>} etiquetaCerrar={t('app.ficha.cerrar')} className="overflow-hidden md:inset-x-auto md:left-1/2 md:w-full md:max-w-2xl md:-translate-x-1/2 [&>div:last-child]:px-0 [&>div:last-child]:pt-0 [&>div:nth-child(2)]:absolute [&>div:nth-child(2)]:inset-x-0 [&>div:nth-child(2)]:top-0 [&>div:nth-child(2)]:z-10 [&>div:first-child]:absolute [&>div:first-child]:left-1/2 [&>div:first-child]:z-20 [&>div:first-child]:-translate-x-1/2 [&>div:first-child]:bg-white/70">
    {esArbol ? <PopupTreeCard info={info as SpeciesCard} closePopup={closePopup} /> : type === 'TotemCard' ? <PopupTotemCard info={info as TotemInfo} /> : type === 'ViewpointCard' ? <PopupViewpointCard info={info as HitoCard} /> : <PopupInfoCard info={info as HitoCard} />}
  </HojaInferior>;
}
