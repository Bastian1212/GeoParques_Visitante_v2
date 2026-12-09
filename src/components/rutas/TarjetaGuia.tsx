import { useTranslation } from 'react-i18next';
import { Headphones, Pause, Play } from '../ui/iconos.ts';
import type { ParadaRuta, RutaNarrada } from '../../helpers/rutas/ruta.ts';
import type { EstadoNarracion } from '../../hooks/rutas/useNarracion';
import type { EstadoPantalla } from '../../hooks/rutas/usePantallaEncendida';

interface Props {
  ruta: RutaNarrada;
  visitadas: ReadonlySet<string>;
  proxima: ParadaRuta | null;
  /** Metros hasta la próxima y si se miden por el sendero; null mientras no hay ubicación. */
  distancia: { metros: number; porSendero: boolean } | null;
  fueraDeRutaM: number | null;
  estadoGps: string;
  pantalla: EstadoPantalla;
  /** Relato que sigue sonando con la hoja cerrada. */
  escuchando: { parada: ParadaRuta; estado: EstadoNarracion; pausar: () => void; continuar: () => void; abrir: () => void } | null;
  onEscuchar: (parada: ParadaRuta) => void;
}

const SIN_UBICACION = new Set(['sin-permiso', 'no-disponible', 'error']);
const ENLACE = 'mov-enlace inline-flex min-h-11 items-center gap-1.5 text-sm font-bold text-bosque-700 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-bosque-700 rounded-md';

/** Hoja baja durante el recorrido: qué parada viene, a cuánto y cuánto va de la ruta. */
export default function TarjetaGuia({ ruta, visitadas, proxima, distancia, fueraDeRutaM, estadoGps, pantalla, escuchando, onEscuchar }: Props) {
  const { t } = useTranslation();
  const numero = proxima ? ruta.paradas.indexOf(proxima) + 1 : 0;
  const sinUbicacion = SIN_UBICACION.has(estadoGps);
  const fuera = fueraDeRutaM !== null;
  const avance = ruta.paradas.length ? visitadas.size / ruta.paradas.length : 0;

  return (
    <section aria-label={t('app.rutas.titulo')} className="pointer-events-auto rounded-t-[22px] bg-white px-5 pb-[calc(env(safe-area-inset-bottom)+20px)] pt-5 shadow-[0_-6px_24px_rgba(22,58,42,0.08)]">
      {fuera && (
        <p role="alert" className="mb-3.5 border-l-2 border-[#B7791F] pl-2.5 text-[13.5px] leading-snug text-ambar-texto">
          {t('app.rutas.guia.fueraTitulo')}. {t('app.rutas.guia.fueraTexto', { metros: fueraDeRutaM })}
        </p>
      )}

      {proxima && (
        <>
          <p className="text-[12.5px] text-[#5B6A61]">{t('app.rutas.guia.proxima', { numero })}</p>
          <p className="mt-0.5 text-[17px] font-bold leading-tight">{proxima.nombre}</p>
          {!fuera && (
            <p className="mt-0.5 text-[13px] text-[#5B6A61]">
              {distancia
                ? t(distancia.porSendero ? 'app.rutas.guia.aDistancia' : 'app.rutas.guia.enLineaRecta', { metros: distancia.metros })
                : sinUbicacion ? t('app.rutas.guia.sinGps') : t('app.rutas.guia.buscando')}
            </p>
          )}
        </>
      )}

      <div aria-hidden="true" className="mt-3.5 h-[3px] overflow-hidden rounded-full bg-[#DFE8E0]">
        <div className="h-full bg-bosque-700 transition-[width] duration-500" style={{ width: `${Math.round(avance * 100)}%` }} />
      </div>

      {escuchando ? (
        <div className="mt-2 flex items-center gap-3">
          <button
            type="button"
            onClick={escuchando.estado === 'sonando' ? escuchando.pausar : escuchando.continuar}
            aria-label={escuchando.estado === 'sonando' ? t('app.rutas.parada.pausar') : t('app.rutas.parada.continuar')}
            className="mov-control grid h-9 w-9 shrink-0 place-items-center rounded-full bg-bosque-700 text-white focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-bosque-700 focus-visible:ring-offset-2"
          >
            {escuchando.estado === 'sonando' ? <Pause aria-hidden="true" size={14} fill="currentColor" /> : <Play aria-hidden="true" size={14} fill="currentColor" />}
          </button>
          <p className="min-w-0 flex-1 truncate text-[13px] text-[#3D4C43]">{t('app.rutas.guia.escuchando', { nombre: escuchando.parada.nombre })}</p>
          <button type="button" onClick={escuchando.abrir} className={ENLACE}>{t('app.rutas.guia.abrirTexto')}</button>
        </div>
      ) : proxima && !fuera && (
        // Sin GPS (o con mala señal) cada parada se puede escuchar a mano.
        <button type="button" onClick={() => onEscuchar(proxima)} className={`${ENLACE} mt-1`}>
          <Headphones aria-hidden="true" size={17} />{t('app.rutas.guia.escucharAhora')}
        </button>
      )}
      {pantalla === 'no-disponible' && <p className="mt-1 text-[12.5px] leading-snug text-[#5B6A61]">{t('app.rutas.guia.pantallaManual')}</p>}
    </section>
  );
}
