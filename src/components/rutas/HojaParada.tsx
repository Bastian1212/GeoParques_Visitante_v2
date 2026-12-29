import { useTranslation } from 'react-i18next';
import { Boton, HojaInferior } from '../ui/index.ts';
import { Pause, Play } from '../ui/iconos.ts';
import { partesNombre } from '../../helpers/rutas/nombre.ts';
import type { Relato } from '../../helpers/rutas/ruta.ts';
import type { EstadoNarracion } from '../../hooks/rutas/useNarracion';

interface Props {
  /** La parada o la cápsula abierta. */
  relato: (Relato & { imagenes?: string[] }) | null;
  /** Línea bajo el título: «Parada 2 de 5», «En el camino». */
  antetitulo: string;
  textoBoton: string;
  narracion: { disponible: boolean; estado: EstadoNarracion; progreso: number; pausar: () => void; continuar: () => void; repetir: () => void };
  onCerrar: () => void;
  /** Dónde va la hoja cuando no sube desde abajo (computador, teléfono acostado). */
  className: string;
}

const TITULO = 'min-w-0 pt-1.5 text-pretty font-display text-[28px] font-bold leading-[1.08] text-bosque-900 font-stretch-75%';

/** Hoja de un relato: suena y el texto completo queda para leer. Se abre sola al llegar a una parada. */
export default function HojaParada({ relato, antetitulo, textoBoton, narracion, onCerrar, className }: Props) {
  const { t, i18n } = useTranslation();
  if (!relato) return null;
  const { estado, progreso } = narracion;
  const sonando = estado === 'sonando';
  const accion = sonando ? narracion.pausar : estado === 'pausada' ? narracion.continuar : narracion.repetir;
  const etiqueta = sonando ? t('app.rutas.parada.pausar') : estado === 'pausada' ? t('app.rutas.parada.continuar') : t('app.rutas.parada.reproducir');
  const { titulo, cientifico, detalle } = partesNombre(relato.nombre);
  const Icono = sonando ? Pause : Play;
  const traducida = relato.idiomaRelato === (i18n.language === 'en' ? 'en' : 'es');

  return (
    <HojaInferior
      abierta
      modal={false}
      titulo={titulo}
      tituloClassName={TITULO}
      etiquetaCerrar={t('app.rutas.parada.cerrar')}
      onCerrar={onCerrar}
      className={`mx-auto max-w-xl lateral:rounded-3xl ${className}`}
    >
      <p className="-mt-2 mb-5 flex flex-wrap gap-x-3 text-[15px] leading-snug text-tinta-suave"><span>{antetitulo}</span>{cientifico && <i lang="la">{cientifico}</i>}{detalle && <span>{detalle}</span>}</p>
      {narracion.disponible ? (
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={accion}
            aria-label={etiqueta}
            className="mov-control grid h-14 w-14 shrink-0 place-items-center rounded-full bg-bosque-700 text-white hover:bg-bosque-900 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-bosque-700 focus-visible:ring-offset-2"
          >
            <Icono aria-hidden="true" size={22} fill="currentColor" />
          </button>
          <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-musgo" role="progressbar" aria-label={etiqueta} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(progreso * 100)}>
            <div className="h-full rounded-full bg-bosque-700 transition-[width] duration-500" style={{ width: `${Math.round(progreso * 100)}%` }} />
          </div>
          <button type="button" onClick={narracion.repetir} className="mov-enlace min-h-11 rounded-md px-1 text-[15px] font-bold text-bosque-700 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-bosque-700">
            {t('app.rutas.parada.repetir')}
          </button>
        </div>
      ) : (
        <p className="rounded-2xl bg-ambar-suave p-3.5 text-[15px] leading-snug text-ambar-texto">{t('app.rutas.parada.sinVoz')}</p>
      )}

      {relato.imagenes?.[0] && <img src={relato.imagenes[0]} alt="" className="mt-4 aspect-video w-full rounded-2xl bg-musgo object-cover" />}
      {!traducida && <p className="mt-4 text-sm text-tinta-suave">{t('app.rutas.parada.otroIdioma')}</p>}
      <div lang={relato.idiomaRelato} className="mt-5 space-y-3 text-[17px] leading-relaxed text-tinta">
        {relato.relato.split(/\n{2,}/).map((parrafo, i) => <p key={i}>{parrafo}</p>)}
      </div>

      <Boton tamano="lg" className="mt-6 w-full" onClick={onCerrar}>
        {textoBoton}
      </Boton>
    </HojaInferior>
  );
}
