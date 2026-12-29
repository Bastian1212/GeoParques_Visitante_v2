import { useTranslation } from 'react-i18next';
import { Boton } from '../ui/index.ts';
import { Check, Headphones, MapPin, Pause, Play } from '../ui/iconos.ts';
import { partesNombre } from '../../helpers/rutas/nombre.ts';
import type { Capsula, ParadaRuta, RutaNarrada } from '../../helpers/rutas/ruta.ts';
import type { EstadoNarracion } from '../../hooks/rutas/useNarracion';
import type { EstadoPantalla } from '../../hooks/rutas/usePantallaEncendida';
import FotoRuta from './FotoRuta';
import { LEJOS_M, distanciaViva } from './formato.ts';

interface Props {
  ruta: RutaNarrada;
  /** Lugar de la ruta en la lista, para su foto. */
  indice: number;
  /** Panel a la izquierda del mapa (computador, teléfono acostado): suma la foto y las paradas. */
  lateral: boolean;
  visitadas: ReadonlySet<string>;
  proxima: ParadaRuta | null;
  /** Metros hasta la próxima y si se miden por el sendero; null mientras no hay ubicación. */
  distancia: { metros: number; porSendero: boolean } | null;
  fueraDeRutaM: number | null;
  /** Metros hasta la parada 1 cuando aún no empieza y el inicio es lo que le queda más a mano; null si le conviene entrar por otro punto. */
  inicioM: number | null;
  estadoGps: string;
  pantalla: EstadoPantalla;
  /** Relato que suena con la hoja cerrada. Solo las cápsulas se pueden omitir. */
  escuchando: { nombre: string; estado: EstadoNarracion; progreso: number; pausar: () => void; continuar: () => void; abrir: () => void; omitir?: () => void } | null;
  onEscuchar: (parada: ParadaRuta) => void;
  /** Historia del tramo que viene: sin ubicación o fuera del sendero no empieza sola y se ofrece a mano. */
  capsula: Capsula | null;
  onEscucharCapsula: (capsula: Capsula) => void;
  onTerminar: () => void;
}

const SIN_UBICACION = new Set(['sin-permiso', 'no-disponible', 'error']);
const ENLACE = 'mov-enlace inline-flex min-h-11 items-center rounded-md text-[15px] font-bold text-bosque-700 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-bosque-700';

/** Guía durante el recorrido: qué parada viene, a cuánto queda y qué está sonando. */
export default function TarjetaGuia({ ruta, indice, lateral, visitadas, proxima, distancia, fueraDeRutaM, inicioM, estadoGps, pantalla, escuchando, onEscuchar, capsula, onEscucharCapsula, onTerminar }: Props) {
  const { t, i18n } = useTranslation();
  const sinUbicacion = SIN_UBICACION.has(estadoGps);
  const fuera = fueraDeRutaM !== null;
  const lejos = fuera && fueraDeRutaM > LEJOS_M;
  const aviso = lejos ? 'lejos' : inicioM !== null ? 'inicio' : visitadas.size === 0 ? 'entra' : 'fuera';
  const metros = (valor: number) => ({ distancia: distanciaViva(t, valor, i18n.language) });
  const partes = proxima ? partesNombre(proxima.nombre) : null;
  const ubicacion = distancia
    ? t(distancia.porSendero ? 'app.rutas.guia.aDistancia' : 'app.rutas.guia.enLineaRecta', metros(distancia.metros))
    : t(sinUbicacion ? 'app.rutas.guia.sinGps' : 'app.rutas.guia.buscando');

  return (
    <section aria-label={ruta.nombre} className="pointer-events-auto flex flex-col overflow-hidden rounded-t-3xl bg-white shadow-flotante lateral:h-full lateral:rounded-3xl">
      {lateral && (
        <header className="relative isolate shrink-0 bg-bosque-900 px-5 pb-5 pt-20 text-white [@media(max-height:480px)]:pb-4 [@media(max-height:480px)]:pt-4">
          <FotoRuta ruta={ruta} indice={indice} prioritaria className="-z-20" />
          <div aria-hidden="true" className="absolute inset-0 -z-10 bg-linear-to-t from-bosque-900/90 to-bosque-900/30" />
          <div className="flex items-end justify-between gap-4 [@media(max-height:480px)]:items-center">
            <h1 className="min-w-0 text-balance font-display text-[28px] font-bold leading-[1.05] font-stretch-75% [@media(max-height:480px)]:line-clamp-2 [@media(max-height:480px)]:text-[22px]">{ruta.nombre}</h1>
            <Boton variante="vidrio" className="h-11 px-4 text-[15px]" onClick={onTerminar}>{t('app.rutas.guia.terminar')}</Boton>
          </div>
          <Avance escuchadas={visitadas.size} total={ruta.paradas.length} className="mt-3 text-white" />
        </header>
      )}

      <div className="px-5 pb-[calc(env(safe-area-inset-bottom)+20px)] pt-5 lateral:min-h-0 lateral:flex-1 lateral:overflow-y-auto">
        {fuera && (
          <div className="mb-5 flex gap-3 rounded-2xl bg-ambar-suave p-3.5 text-[15px] leading-snug text-ambar-texto">
            <MapPin aria-hidden="true" size={20} className="shrink-0" />
            <div>
              {/* Solo el título es alerta: los metros cambian con cada lectura y se repetirían. */}
              <p role="alert" className="font-bold">{t(`app.rutas.guia.${aviso}Titulo`)}</p>
              <p className="mt-0.5">{t(`app.rutas.guia.${aviso}Texto`, metros(inicioM ?? fueraDeRutaM))}</p>
            </div>
          </div>
        )}

        {proxima && partes && (
          <div className="flex gap-3.5">
            <span aria-hidden="true" className="grid h-9 w-9 shrink-0 place-items-center rounded-full border-[3px] border-bosque-700 bg-white text-base font-bold text-bosque-700">{ruta.paradas.indexOf(proxima) + 1}</span>
            <div className="min-w-0">
              <h2 className="text-pretty font-display text-[28px] font-bold leading-[1.08] text-tinta font-stretch-75%"><span className="sr-only">{t('app.rutas.guia.proxima', { numero: ruta.paradas.indexOf(proxima) + 1 })}. </span>{partes.titulo}</h2>
              {partes.cientifico && <p className="mt-1 text-[15px] text-tinta-suave"><i lang="la">{partes.cientifico}</i></p>}
              {!fuera && <p className={distancia ? 'mt-1.5 text-lg font-bold text-bosque-700' : 'mt-1.5 text-[15px] leading-snug text-tinta-suave'}>{ubicacion}</p>}
            </div>
          </div>
        )}

        {escuchando ? (
          <div className="mt-5 rounded-2xl bg-musgo p-3.5">
            <div className="flex items-center gap-3.5">
              <button
                type="button"
                onClick={escuchando.estado === 'sonando' ? escuchando.pausar : escuchando.continuar}
                aria-label={escuchando.estado === 'sonando' ? t('app.rutas.parada.pausar') : t('app.rutas.parada.continuar')}
                className="mov-control grid h-12 w-12 shrink-0 place-items-center rounded-full bg-bosque-700 text-white hover:bg-bosque-900 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-bosque-700 focus-visible:ring-offset-2"
              >
                {escuchando.estado === 'sonando' ? <Pause aria-hidden="true" size={19} fill="currentColor" /> : <Play aria-hidden="true" size={19} fill="currentColor" />}
              </button>
              <div className="min-w-0 flex-1">
                <p className="line-clamp-2 text-[15px] font-bold leading-snug text-tinta">{partesNombre(escuchando.nombre).titulo}</p>
                <div aria-hidden="true" className="mt-2 h-1.5 overflow-hidden rounded-full bg-white"><div className="h-full rounded-full bg-bosque-700 transition-[width] duration-500" style={{ width: `${Math.round(escuchando.progreso * 100)}%` }} /></div>
              </div>
            </div>
            <div className="-mb-1.5 mt-1 flex gap-x-6 pl-[62px]">
              <button type="button" onClick={escuchando.abrir} className={ENLACE}>{t('app.rutas.guia.abrirTexto')}</button>
              {escuchando.omitir && <button type="button" onClick={escuchando.omitir} className={ENLACE}>{t('app.rutas.guia.omitir')}</button>}
            </div>
          </div>
        ) : proxima && (
          // Sin GPS, con mala señal o lejos del sendero, cada parada se puede escuchar a mano: ahí es
          // la acción principal. En el sendero suena sola al llegar, así que el botón baja de tono.
          <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-1">
            <Boton icono={Headphones} variante={sinUbicacion || fuera ? 'primario' : 'secundario'} className="min-w-fit flex-1" onClick={() => onEscuchar(proxima)}>{t('app.rutas.guia.escucharAhora')}</Boton>
            {(sinUbicacion || fuera) && capsula && <button type="button" onClick={() => onEscucharCapsula(capsula)} className={ENLACE}>{t('app.rutas.guia.historiaCamino')}</button>}
          </div>
        )}
        {pantalla === 'no-disponible' && <p className="mt-3 text-sm leading-snug text-tinta-suave">{t('app.rutas.guia.pantallaManual')}</p>}

        {lateral && (
          <ol aria-label={t('app.rutas.listaParadas')} className="mt-5 border-t border-borde pt-3">
            {ruta.paradas.map((parada, i) => {
              const escuchada = visitadas.has(parada.id);
              return (
                <li key={parada.id} aria-current={parada.id === proxima?.id ? 'step' : undefined}>
                  <button type="button" onClick={() => onEscuchar(parada)} className="mov-control group -mx-2 flex min-h-12 w-[calc(100%+16px)] items-center gap-3.5 rounded-2xl px-2 py-2 text-left hover:bg-liquen focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-bosque-700">
                    <span aria-hidden="true" className={`ml-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-full border-2 border-bosque-700 text-sm font-bold ${escuchada ? 'bg-bosque-700 text-white' : 'bg-white text-bosque-700'}`}>{escuchada ? <Check size={16} strokeWidth={3} /> : i + 1}</span>
                    <span className="min-w-0 flex-1 font-display text-lg font-bold leading-tight text-tinta font-stretch-75%">{partesNombre(parada.nombre).titulo}{escuchada && <span className="sr-only">, {t('app.rutas.guia.escuchada')}</span>}</span>
                    <Headphones aria-hidden="true" size={18} className="shrink-0 text-bosque-700" />
                  </button>
                </li>
              );
            })}
          </ol>
        )}
      </div>
    </section>
  );
}

/** «2 de 10 paradas» con su barra. Toma el color del texto. */
export function Avance({ escuchadas, total, className = '' }: { escuchadas: number; total: number; className?: string }) {
  const { t } = useTranslation();
  return (
    <div className={`flex min-w-0 items-center gap-3 ${className}`}>
      <p className="shrink-0 text-[15px] font-bold tabular-nums">{t('app.rutas.guia.progreso', { visitadas: escuchadas, total })}</p>
      <div aria-hidden="true" className="relative h-1.5 flex-1 overflow-hidden rounded-full before:absolute before:inset-0 before:bg-current before:opacity-20">
        <div className="relative h-full rounded-full bg-current transition-[width] duration-500" style={{ width: `${total ? Math.round((escuchadas / total) * 100) : 0}%` }} />
      </div>
    </div>
  );
}
