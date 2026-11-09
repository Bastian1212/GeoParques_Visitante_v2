import { useTranslation } from 'react-i18next';
import { HojaInferior } from '../ui';
import PopupTreeCard from './PopupTreeCard';
import PopupInfoCard from './PopupInfoCard';
import PopupTotemCard from './PopupTotemCard';
import PopupViewpointCard from './PopupViewpointCard';
import useEsEscritorio from '../../hooks/useEsEscritorio';
import { nombreEspecie, type SpeciesCard } from '../../helpers/especies/filtros';
import type { HitoCard, TotemInfo } from '../especies/ContenidoHito';
type PopupProps = {
  type: string; info: SpeciesCard | HitoCard | TotemInfo | null; closePopup: () => void; isOpen?: boolean;
  /** Sobre el mapa: en computador la ficha ocupa el panel izquierdo y deja el mapa a la vista. */
  lateral?: boolean;
  /** Solo con `lateral`, en computador: el botón principal de la ficha guía a la especie. */
  onIrAEspecie?: (fichaId: string) => void;
};
// Panel izquierdo en lg: mismo lugar y ancho que el panel del mapa, a toda la altura.
const EN_PANEL_IZQUIERDO = 'lg:inset-x-auto lg:left-4 lg:top-4 lg:bottom-4 lg:w-[400px] lg:max-w-none lg:max-h-none lg:translate-x-0 lg:rounded-3xl';
export default function PopupHandler({ type, info, closePopup, lateral = false, onIrAEspecie }: PopupProps) {
  const { t } = useTranslation();
  const esEscritorio = useEsEscritorio();
  if (!info) return null;
  const esArbol = type === 'TreeCard';
  const titulo = esArbol ? nombreEspecie(info as SpeciesCard) : (info as HitoCard).name || t('app.hito.informacion');
  // Junto al mapa la ficha no bloquea lo que hay detrás: el visitante puede seguir moviendo el mapa.
  const enPanel = lateral && esEscritorio;
  return <HojaInferior abierta modal={!enPanel} onCerrar={closePopup} titulo={<span className="sr-only">{titulo}</span>} etiquetaCerrar={t('app.ficha.cerrar')} className={`overflow-hidden md:inset-x-auto md:left-1/2 md:w-full md:max-w-2xl md:-translate-x-1/2 ${lateral ? EN_PANEL_IZQUIERDO : ''} [&>div:last-child]:px-0 [&>div:last-child]:pt-0 [&>div:nth-child(2)]:absolute [&>div:nth-child(2)]:inset-x-0 [&>div:nth-child(2)]:top-0 [&>div:nth-child(2)]:z-10 [&>div:first-child]:absolute [&>div:first-child]:left-1/2 [&>div:first-child]:z-20 [&>div:first-child]:-translate-x-1/2 [&>div:first-child]:bg-white/70`}>
    {esArbol ? <PopupTreeCard info={info as SpeciesCard} closePopup={closePopup} onIrAEspecie={enPanel ? onIrAEspecie : undefined} /> : type === 'TotemCard' ? <PopupTotemCard info={info as TotemInfo} /> : type === 'ViewpointCard' ? <PopupViewpointCard info={info as HitoCard} /> : <PopupInfoCard info={info as HitoCard} />}
  </HojaInferior>;
}
