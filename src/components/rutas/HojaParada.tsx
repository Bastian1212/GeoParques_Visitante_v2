import { useTranslation } from 'react-i18next';
import { Boton, HojaInferior } from '../ui/index.ts';
import { Pause, Play } from '../ui/iconos.ts';
import type { ParadaRuta } from '../../helpers/rutas/ruta.ts';
import type { EstadoNarracion } from '../../hooks/rutas/useNarracion';

interface Props {
  parada: ParadaRuta | null;
  numero: number;
  total: number;
  /** Número de la siguiente parada sin escuchar, o null si era la última. */
  siguiente: number | null;
  narracion: { disponible: boolean; estado: EstadoNarracion; progreso: number; pausar: () => void; continuar: () => void; repetir: () => void };
  onCerrar: () => void;
}

const TITULO = 'pt-1 font-display text-xl font-semibold leading-tight tracking-[-0.01em] text-bosque-900';

/** Hoja que se abre al llegar a una parada: el relato suena y el texto completo queda para leer. */
export default function HojaParada({ parada, numero, total, siguiente, narracion, onCerrar }: Props) {
  const { t, i18n } = useTranslation();
  if (!parada) return null;
  const { estado, progreso } = narracion;
  const sonando = estado === 'sonando';
  const accion = sonando ? narracion.pausar : estado === 'pausada' ? narracion.continuar : narracion.repetir;
  const etiqueta = sonando ? t('app.rutas.parada.pausar') : estado === 'pausada' ? t('app.rutas.parada.continuar') : t('app.rutas.parada.reproducir');
  const Icono = sonando ? Pause : Play;
  const traducida = parada.idiomaRelato === (i18n.language === 'en' ? 'en' : 'es');

  return (
    <HojaInferior
      abierta
      modal={false}
      titulo={<><span className="block font-sans text-[12.5px] font-normal tracking-normal text-[#5B6A61]">{t('app.rutas.parada.numero', { numero, total })}</span>{' '}{parada.nombre}</>}
      tituloClassName={TITULO}
      etiquetaCerrar={t('app.rutas.parada.cerrar')}
      onCerrar={onCerrar}
      className="mx-auto max-w-xl lg:bottom-4 lg:rounded-3xl"
    >
      {narracion.disponible ? (
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={accion}
            aria-label={etiqueta}
            className="mov-control grid h-11 w-11 shrink-0 place-items-center rounded-full bg-bosque-700 text-white hover:bg-bosque-900 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-bosque-700 focus-visible:ring-offset-2"
          >
            <Icono aria-hidden="true" size={17} fill="currentColor" />
          </button>
          <div className="h-[3px] flex-1 overflow-hidden rounded-full bg-[#DFE8E0]" role="progressbar" aria-label={etiqueta} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(progreso * 100)}>
            <div className="h-full rounded-full bg-bosque-700 transition-[width] duration-500" style={{ width: `${Math.round(progreso * 100)}%` }} />
          </div>
          <button type="button" onClick={narracion.repetir} className="mov-enlace min-h-11 rounded-md px-1 text-[13px] font-bold text-bosque-700 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-bosque-700">
            {t('app.rutas.parada.repetir')}
          </button>
        </div>
      ) : (
        <p className="border-l-2 border-[#B7791F] pl-2.5 text-[13.5px] leading-snug text-ambar-texto">{t('app.rutas.parada.sinVoz')}</p>
      )}

      {parada.imagenes[0] && <img src={parada.imagenes[0]} alt="" className="mt-4 aspect-video w-full rounded-2xl bg-musgo object-cover" />}
      {!traducida && <p className="mt-4 text-[13px] text-[#5B6A61]">{t('app.rutas.parada.otroIdioma')}</p>}
      <div lang={parada.idiomaRelato} className="mt-4 space-y-3 text-[15px] leading-relaxed text-[#2B3A31]">
        {parada.relato.split(/\n{2,}/).map((parrafo, i) => <p key={i}>{parrafo}</p>)}
      </div>

      <Boton className="mt-6 w-full" onClick={onCerrar}>
        {siguiente === null ? t('app.rutas.parada.verResumen') : t('app.rutas.parada.seguir', { numero: siguiente })}
      </Boton>
    </HojaInferior>
  );
}
