import { useTranslation } from 'react-i18next';
import { Pause, Play, RotateCcw, SkipForward, X } from '../ui/iconos.ts';

interface Props {
  nombre: string;
  numero: number;
  total: number;
  /** De 0 a 1, dentro del capítulo que suena. */
  progreso: number;
  sonando: boolean;
  terminada: boolean;
  onAccion: () => void;
  onSiguiente: () => void;
  onIr: () => void;
  onCerrar: () => void;
}

const BOTON = 'mov-control grid size-11 shrink-0 place-items-center rounded-full text-white hover:bg-white/15 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-white disabled:opacity-40';

/** Controles de la historia, siempre a mano. En teléfono ocupan el lugar de la barra de navegación. */
export default function Reproductor({ nombre, numero, total, progreso, sonando, terminada, onAccion, onSiguiente, onIr, onCerrar }: Props) {
  const { t } = useTranslation();
  const Icono = terminada ? RotateCcw : sonando ? Pause : Play;
  const avance = ((numero - 1 + progreso) / total) * 100;
  return (
    <section data-tapa-barra aria-label={t('app.historia.reproductor')} className="hi-reproductor mov-panel">
      <div aria-hidden="true" className="hi-avance"><div style={{ transform: `scaleX(${avance / 100})` }} /></div>
      <button type="button" onClick={onAccion} aria-label={t(terminada ? 'app.historia.otraVez' : sonando ? 'app.historia.pausar' : 'app.historia.continuar')} className="mov-control grid size-12 shrink-0 place-items-center rounded-full bg-white text-bosque-900 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ambar focus-visible:ring-offset-2 focus-visible:ring-offset-bosque-900">
        <Icono aria-hidden="true" size={20} fill={terminada ? 'none' : 'currentColor'} />
      </button>
      <button type="button" onClick={onIr} aria-label={t('app.historia.irA', { nombre })} className="min-h-11 min-w-0 flex-1 rounded-lg px-1 text-left focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-white">
        <span className="line-clamp-2 text-[15px] font-bold leading-tight">{terminada ? t('app.historia.terminada') : nombre}</span>
        <span className="block text-[13px] leading-snug text-white/75 tabular-nums">{t('app.historia.avance', { numero, total })}</span>
      </button>
      <button type="button" onClick={onSiguiente} disabled={numero >= total} aria-label={t('app.historia.siguiente')} className={BOTON}><SkipForward aria-hidden="true" size={20} fill="currentColor" /></button>
      <button type="button" onClick={onCerrar} aria-label={t('app.historia.cerrar')} className={BOTON}><X aria-hidden="true" size={20} /></button>
    </section>
  );
}
