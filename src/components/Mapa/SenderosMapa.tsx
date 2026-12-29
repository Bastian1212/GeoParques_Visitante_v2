import { useEffect, useLayoutEffect, useRef, type MouseEvent } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import type { RutaNarrada } from '../../helpers/rutas/ruta.ts';
import DatosRuta from '../rutas/DatosRuta';
import { datosRuta } from '../rutas/formato.ts';
import { ChevronRight } from '../ui/iconos.ts';

interface Props {
  rutas: RutaNarrada[];
  /** Id del sendero que el mapa está dibujando. */
  elegido: string;
  onElegir: (id: string) => void;
  escritorio: boolean;
}

/**
 * Senderos sobre el mapa. En teléfono son tarjetas que se deslizan: la que queda al centro es la que
 * se dibuja; con el teléfono acostado van a la izquierda. En computador, una lista en el panel: se dibuja la que se apunta. Tocar abre el sendero.
 */
export default function SenderosMapa({ rutas, elegido, onElegir, escritorio }: Props) {
  const { t, i18n } = useTranslation();
  const lista = useRef<HTMLUListElement>(null);
  const espera = useRef(0);
  const inicial = useRef(elegido);

  // Al volver desde un sendero, su tarjeta es la que está a la vista.
  useLayoutEffect(() => {
    const tira = lista.current;
    const tarjeta = tira?.querySelector<HTMLElement>(`[data-sendero="${inicial.current}"]`);
    if (tira && tarjeta) tira.scrollLeft = tarjeta.offsetLeft - (tira.clientWidth - tarjeta.offsetWidth) / 2;
  }, []);
  useEffect(() => () => window.clearTimeout(espera.current), []);

  // Se espera a que la tira se detenga: Safari recién incorpora el evento `scrollend`.
  function alDeslizar() {
    window.clearTimeout(espera.current);
    espera.current = window.setTimeout(() => {
      const tira = lista.current;
      if (!tira || tira.scrollWidth <= tira.clientWidth) return;
      const centro = tira.scrollLeft + tira.clientWidth / 2;
      const lejania = ({ offsetLeft, offsetWidth }: HTMLElement) => Math.abs(offsetLeft + offsetWidth / 2 - centro);
      const [cercana] = [...tira.querySelectorAll<HTMLElement>('[data-sendero]')].sort((a, b) => lejania(a) - lejania(b));
      if (cercana?.dataset.sendero) onElegir(cercana.dataset.sendero);
    }, 90);
  }

  // La tarjeta que asoma al lado primero pasa al centro; se abre la que ya está ahí.
  function alTocar(evento: MouseEvent<HTMLAnchorElement>, id: string) {
    if (escritorio || id === elegido) return;
    evento.preventDefault();
    const suave = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    evento.currentTarget.scrollIntoView({ behavior: suave ? 'smooth' : 'instant', block: 'nearest', inline: 'center' });
  }

  return (
    <section data-senderos aria-label={t('app.mapa.senderos')} className="mov-panel pointer-events-none absolute inset-x-0 bottom-[calc(108px+env(safe-area-inset-bottom))] z-600 max-lg:[@media(max-height:480px)]:w-[380px] lg:pointer-events-auto lg:static lg:min-h-0 lg:flex-1 lg:overflow-y-auto lg:border-t lg:border-borde">
      {/* La tira misma recibe el dedo: con `pointer-events: none`, Safari en iPhone no la desliza. */}
      <ul ref={lista} onScroll={alDeslizar} className="pointer-events-auto relative -my-5 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 py-5 [scrollbar-width:none] lg:my-0 lg:flex-col lg:gap-1 lg:overflow-visible lg:p-3">
        {rutas.map((ruta) => (
          <li key={ruta.id} data-sendero={ruta.id} className="w-[calc(100%-32px)] shrink-0 snap-center only:w-full lg:w-full">
            <Link
              to={`/rutas/${ruta.id}`} state={{ desdeMapa: true }} aria-current={ruta.id === elegido ? 'true' : undefined}
              onClick={(evento) => alTocar(evento, ruta.id)}
              // Solo con teclado: al tocar, Chrome también enfoca y la tarjeta se abriría sin pasar al centro.
              onFocus={({ currentTarget }) => { if (currentTarget.matches(':focus-visible')) onElegir(ruta.id); }} onPointerEnter={escritorio ? () => onElegir(ruta.id) : undefined}
              className="mov-enlace flex h-full items-center gap-4 rounded-3xl bg-white p-5 shadow-flotante focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-bosque-700 lg:rounded-2xl lg:p-4 lg:shadow-none lg:aria-[current]:bg-musgo"
            >
              <div className="min-w-0 flex-1">
                <p className="text-balance font-display text-[22px] font-bold leading-[1.1] font-stretch-75%">{ruta.nombre}</p>
                <DatosRuta datos={datosRuta(t, ruta, i18n.language, false)} className="mt-2 text-sm text-tinta-suave" />
              </div>
              <ChevronRight aria-hidden="true" size={22} className="shrink-0 text-bosque-700" />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
