import type { ReactNode } from 'react';
import { listaTextos } from '../../helpers/especies/filtros';
export interface HitoCard { _id?: string; name?: string; description?: string; images?: string[] }
export interface TotemInfo extends HitoCard { _idTrials?: string }
export default function ContenidoHito({ info, children }: { info: HitoCard; children?: ReactNode }) {
  const imagenes = listaTextos(info.images);
  return <>
    {imagenes.length > 0 && <div className="flex snap-x snap-mandatory overflow-x-auto">{imagenes.map((foto, indice) => <img key={`${foto}-${indice}`} src={foto} alt={info.name || ''} loading={indice ? 'lazy' : 'eager'} className="h-[248px] w-full shrink-0 snap-center object-cover" />)}</div>}
    <div className="px-5 pb-5 pt-6"><h2 className="font-display text-[40px] font-bold leading-tight [font-stretch:75%]">{info.name}</h2>{info.description && <p className="mt-4 whitespace-pre-line text-tinta-suave">{info.description}</p>}{children}</div>
  </>;
}
