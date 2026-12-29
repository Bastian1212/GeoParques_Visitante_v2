import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Boton, Chip, HojaInferior } from '../ui';
import { contarFiltros, FILTROS_VACIOS, type SpeciesFilters, type FilterOptions } from '../../helpers/especies/filtros';

export default function FiltrosEspecies({ filtros, opciones, onAplicar, onCerrar }: { filtros: SpeciesFilters; opciones: FilterOptions; onAplicar: (_filtros: SpeciesFilters) => void; onCerrar: () => void }) {
  const { t } = useTranslation();
  const [borrador, setBorrador] = useState(filtros);
  function alternar(campo: Exclude<keyof SpeciesFilters, 'sector'>, valor: string) {
    setBorrador(actual => ({ ...actual, [campo]: actual[campo].includes(valor) ? actual[campo].filter(item => item !== valor) : [...actual[campo], valor] }));
  }
  return <HojaInferior abierta onCerrar={onCerrar} titulo={t('app.filtros.titulo')} etiquetaCerrar={t('app.filtros.cerrar')} className="md:inset-x-auto md:left-1/2 md:w-full md:max-w-2xl md:-translate-x-1/2 lg:left-auto lg:right-4 lg:top-4 lg:bottom-4 lg:w-[440px] lg:max-w-none lg:max-h-none lg:translate-x-0 lg:rounded-3xl">
    <p className="text-tinta-suave">{t('app.filtros.activos', { count: contarFiltros(borrador) })}</p>
    {(['familia', 'genero', 'conservacion', 'origen', 'follaje'] as const).filter(campo => opciones[campo].length > 0).map(campo => <fieldset key={campo} className="mt-6">
      <legend className="mb-3 font-bold">{t(`app.filtros.${campo}`)}</legend>
      <div className="flex flex-wrap gap-2">{opciones[campo].map(valor => <Chip key={valor} activo={borrador[campo].includes(valor)} onCambio={() => alternar(campo, valor)} className={campo === 'genero' ? 'italic' : ''}>
        {campo === 'conservacion' ? `${valor} ${t(`app.conservacion.${valor}`, { defaultValue: valor })}` : valor}
      </Chip>)}</div>
    </fieldset>)}
    {opciones.sector.length > 0 && <><label className="mt-6 block font-bold" htmlFor="sector-especies">{t('app.filtros.sector')}</label>
    <select id="sector-especies" value={borrador.sector} onChange={evento => setBorrador(actual => ({ ...actual, sector: evento.target.value }))} className="mov-feedback mt-3 h-12 w-full rounded-2xl border border-borde bg-liquen px-4">
      <option value="">{t('app.filtros.todosSectores')}</option>
      {opciones.sector.map(sector => <option key={sector}>{sector}</option>)}
    </select></>}
    <div className="sticky -bottom-[calc(20px+env(safe-area-inset-bottom))] -mb-[calc(20px+env(safe-area-inset-bottom))] pb-[calc(16px+env(safe-area-inset-bottom))] mt-6 flex gap-3 bg-white pt-3">
      <Boton variante="secundario" onClick={() => setBorrador({ ...FILTROS_VACIOS })}>{t('app.filtros.limpiar')}</Boton>
      <Boton className="flex-1" onClick={() => onAplicar(borrador)}>{t('app.filtros.mostrar')}</Boton>
    </div>
  </HojaInferior>;
}
