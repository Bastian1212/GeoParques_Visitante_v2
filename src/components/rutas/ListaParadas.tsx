import { useTranslation } from 'react-i18next';
import { partesNombre } from '../../helpers/rutas/nombre.ts';
import type { RutaPreparada } from '../../helpers/rutas/progreso.ts';
import type { Capsula, RutaNarrada } from '../../helpers/rutas/ruta.ts';
import { Headphones } from '../ui/iconos.ts';
import { distanciaTexto } from './formato.ts';

interface Props {
  ruta: RutaNarrada;
  preparada: RutaPreparada | null;
  /** Parada que se mira con el mouse, para destacarla en el mapa. */
  onMirar: (id: string | null) => void;
  onCapsula: (capsula: Capsula) => void;
  className?: string;
}

/** Las paradas como un camino: una línea las une y los números son los del mapa. */
export default function ListaParadas({ ruta, preparada, onMirar, onCapsula, className = '' }: Props) {
  const { t, i18n } = useTranslation();
  return (
    <ol className={className} onPointerLeave={() => onMirar(null)}>
      {ruta.paradas.map((parada, i) => {
        const { titulo, cientifico, detalle } = partesNombre(parada.nombre);
        const capsulas = ruta.capsulas.filter(({ despuesDe }) => despuesDe === parada.id);
        return (
          <li key={parada.id} onPointerEnter={({ pointerType }) => { if (pointerType === 'mouse') onMirar(parada.id); }} className="group relative pb-7 pl-12 before:absolute before:bottom-0 before:left-[15px] before:top-8 before:w-0.5 before:bg-borde last:pb-0 last:before:hidden">
            <span aria-hidden="true" className="absolute left-0 top-0 grid h-8 w-8 place-items-center rounded-full border-2 border-bosque-700 bg-white text-sm font-bold text-bosque-700 transition-colors group-hover:bg-bosque-700 group-hover:text-white">{i + 1}</span>
            <div className="flex items-baseline justify-between gap-4 pt-0.5">
              <p className="text-pretty font-display text-[22px] font-bold leading-[1.15] text-tinta font-stretch-75%">{titulo}</p>
              <span className="shrink-0 text-sm tabular-nums text-tinta-suave">{distanciaTexto(t, preparada?.avanceParada.get(parada.id) ?? 0, i18n.language)}</span>
            </div>
            {cientifico && <p className="mt-1 flex flex-wrap gap-x-3 text-[15px] leading-snug text-tinta-suave"><i lang="la">{cientifico}</i>{detalle && <span>{detalle}</span>}</p>}
            {capsulas.map((capsula) => (
              <button key={capsula.id} type="button" onClick={() => onCapsula(capsula)} className="mov-control mt-4 flex min-h-11 max-w-full items-center gap-2.5 rounded-full bg-musgo py-2 pl-3.5 pr-5 text-left text-[15px] font-bold leading-snug text-bosque-700 hover:bg-[#D6E6D9] focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-bosque-700 focus-visible:ring-offset-2">
                <Headphones aria-hidden="true" size={18} className="shrink-0" />{capsula.nombre}
              </button>
            ))}
          </li>
        );
      })}
    </ol>
  );
}
