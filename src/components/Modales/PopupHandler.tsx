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
  /** En el catálogo, el panel lateral conserva velo y foco modal. */
  modal?: boolean;
  /** Con `lateral`, permite guiar al ejemplar elegido tanto en móvil como en computador. */
  onIrAArbol?: () => void;
  /** Con `lateral`, permite guiar al tótem o mirador abierto (los hitos informativos no lo ofrecen). */
  onIrAHito?: () => void;
};
// Panel izquierdo en lg: mismo lugar y ancho que el panel del mapa, a toda la altura.
const EN_PANEL_IZQUIERDO = 'lg:inset-x-auto lg:left-4 lg:top-4 lg:bottom-4 lg:w-[400px] lg:max-w-none lg:max-h-none lg:translate-x-0 lg:rounded-3xl';
const EN_PANEL_CATALOGO = 'lg:inset-x-auto lg:inset-y-0 lg:left-0 lg:w-[440px] lg:max-w-none lg:max-h-none lg:translate-x-0 lg:rounded-none lg:shadow-[16px_0_64px_rgba(8,18,13,0.22)] lg:[&>div:first-child]:hidden lg:[&>div:last-child]:pb-0 lg:[&>div:last-child]:[scrollbar-width:none] lg:[&>div:last-child::-webkit-scrollbar]:hidden lg:[&>div:last-child>img]:h-[240px]';
export default function PopupHandler({ type, info, closePopup, lateral = false, modal, onIrAArbol, onIrAHito }: PopupProps) {
  const { t } = useTranslation();
  const esEscritorio = useEsEscritorio();
  if (!info) return null;
  const esArbol = type === 'TreeCard';
  const titulo = esArbol ? nombreEspecie(info as SpeciesCard) : (info as HitoCard).name || t('app.hito.informacion');
  // Junto al mapa la ficha no bloquea lo que hay detrás: el visitante puede seguir moviendo el mapa.
  const enPanel = lateral && esEscritorio;
  const enCatalogo = lateral && modal === true;
  return <HojaInferior abierta modal={modal ?? !enPanel} veloClassName={enCatalogo ? 'bg-[rgba(8,18,13,0.45)] lg:bg-bosque-900/30 lg:backdrop-blur-[2px]' : undefined} onCerrar={closePopup} titulo={<span className="sr-only">{titulo}</span>} etiquetaCerrar={t('app.ficha.cerrar')} className={`overflow-hidden md:inset-x-auto md:left-1/2 md:w-full md:max-w-2xl md:-translate-x-1/2 ${lateral ? enCatalogo ? EN_PANEL_CATALOGO : EN_PANEL_IZQUIERDO : ''} [&>div:last-child]:px-0 [&>div:last-child]:pt-0 [&>div:nth-child(2)]:absolute [&>div:nth-child(2)]:inset-x-0 [&>div:nth-child(2)]:top-0 [&>div:nth-child(2)]:z-10 [&>div:first-child]:absolute [&>div:first-child]:left-1/2 [&>div:first-child]:z-20 [&>div:first-child]:-translate-x-1/2 [&>div:first-child]:bg-white [&>div:first-child]:shadow-[0_1px_5px_rgba(8,18,13,0.6)]`}>
    {esArbol ? <PopupTreeCard info={info as SpeciesCard} closePopup={closePopup} onIrAArbol={lateral ? onIrAArbol : undefined} /> : type === 'TotemCard' ? <PopupTotemCard info={info as TotemInfo} onIr={lateral ? onIrAHito : undefined} /> : type === 'ViewpointCard' ? <PopupViewpointCard info={info as HitoCard} onIr={lateral ? onIrAHito : undefined} /> : <PopupInfoCard info={info as HitoCard} />}
  </HojaInferior>;
}
