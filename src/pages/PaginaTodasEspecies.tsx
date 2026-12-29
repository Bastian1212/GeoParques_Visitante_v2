import { useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import jardin from '../assets/jardin1.jpg';
import TarjetaEspecie, { type TamanoTarjeta } from '../components/componenteEspecies/TarjetaEspecie';
import useFotosAlBajar from '../components/componenteEspecies/useFotosAlBajar';
import FiltrosEspecies from '../components/especies/FiltrosEspecies';
import useFichaArbol from '../hooks/useFichaArboles/useFichaArbol';
import PopupHandler from '../components/Modales/PopupHandler';
import ModalReporteVisitante from '../components/Modales/ModalReporteVisitante';
import { Boton, Chip, LayoutGrid, List, Search, SlidersHorizontal } from '../components/ui';
import { contarFiltros, FILTROS_VACIOS, filtrarEspecies, opcionesFiltros, type SpeciesFilters } from '../helpers/especies/filtros';
import { mosaico } from '../helpers/especies/mosaico';
export default function PaginaTodasEspecies() {
  const { t } = useTranslation();
  const { fichaArbolData, isModalOpenI, modalType, closeModalI, modalInfo, cargandoFichas, errorFichas, reintentarFichas } = useFichaArbol();
  const [busqueda, setBusqueda] = useState('');
  const [origen, setOrigen] = useState('todas');
  const [vista, setVista] = useState('tarjetas');
  const [filtros, setFiltros] = useState<SpeciesFilters>({ ...FILTROS_VACIOS });
  const [mostrarFiltros, setMostrarFiltros] = useState(false);
  const opciones = useMemo(() => opcionesFiltros(fichaArbolData), [fichaArbolData]);
  const resultado = useMemo(() => filtrarEspecies(fichaArbolData, { busqueda, origen, filtros }), [fichaArbolData, busqueda, origen, filtros]);
  const tamanos = useMemo<TamanoTarjeta[]>(() => {
    const [dos, tres, cuatro] = ([2, 3, 4] as const).map(columnas => mosaico(resultado.length, columnas));
    return resultado.map((_, i) => ({ '--c2': dos[i][0], '--c3': tres[i][0], '--f3': tres[i][1], '--c4': cuatro[i][0], '--f4': cuatro[i][1] }));
  }, [resultado]);
  const mosaicoRef = useRef<HTMLDivElement>(null);
  // La clave junta lo que cambia las tarjetas en pantalla: qué especies son y en qué vista.
  useFotosAlBajar(mosaicoRef, vista === 'tarjetas' ? resultado : null);
  return <div className="min-h-screen bg-liquen pb-32 text-tinta">
    <header className="mov-panel relative h-72 overflow-hidden bg-bosque-900 text-white lg:h-[360px]">
      <img src={jardin} alt="" className="absolute inset-0 h-full w-full object-cover" />
      <div className="absolute inset-0 bg-linear-to-t from-bosque-900/90 to-bosque-900/20" />
      <div className="relative mx-auto flex h-full max-w-5xl flex-col justify-end px-5 pb-14 lg:max-w-[1296px] lg:px-12 lg:pb-16">
        <h1 className="max-w-md font-display text-[52px] font-bold leading-none font-stretch-75% lg:max-w-none lg:text-[76px]">{t('app.especies.titulo')}</h1>
        <p className="mt-2 hidden text-lg text-white/85 lg:block">{t('app.especies.subtitulo')}</p>
      </div>
    </header>
    <div className="relative mx-auto -mt-7 max-w-5xl px-4 lg:max-w-[1296px] lg:px-12">
      <label className="mov-panel mov-feedback flex h-14 items-center gap-3 rounded-full bg-white px-5 shadow-suave lg:h-[60px] lg:px-6">
        <Search size={21} aria-hidden="true" className="shrink-0 text-bosque-700" />
        <input type="search" aria-label={t('app.especies.buscarEtiqueta')} placeholder={t('app.especies.buscarPlaceholder')} value={busqueda} onChange={evento => setBusqueda(evento.target.value)} className="min-w-0 flex-1 bg-transparent text-base outline-hidden" />
      </label>
      {/* En computador (lg) el origen y la barra de herramientas comparten una sola fila. */}
      <div className="lg:my-6 lg:flex lg:items-center lg:justify-between lg:gap-4">
      <div role="group" aria-label={t('app.especies.origenGrupo')} className="mt-6 flex gap-2 overflow-x-auto pb-1 lg:mt-0 lg:pb-0">{['todas', 'nativas', 'introducidas'].map(valor => <Chip key={valor} activo={origen === valor} onCambio={() => setOrigen(valor)}>{t(`app.especies.${valor}`)}</Chip>)}</div>
      <div className="mov-panel my-5 flex flex-wrap items-center justify-between gap-3 lg:my-0 lg:gap-4">
        <p aria-live="polite" className="text-sm text-tinta-suave">{!errorFichas && !cargandoFichas && t('app.especies.contador', { count: resultado.length })}</p>
        <div className="flex items-center gap-2">
          <Boton variante="secundario" icono={SlidersHorizontal} className="h-10 px-3 text-sm" onClick={() => setMostrarFiltros(true)}>{t('app.especies.filtros')}{contarFiltros(filtros) > 0 && <span className="rounded-full bg-bosque-700 px-2 text-white">{contarFiltros(filtros)}</span>}</Boton>
          <div role="group" aria-label={t('app.especies.vistaGrupo')} className="flex rounded-full bg-white p-1">{([['tarjetas', LayoutGrid, 'verTarjetas'], ['lista', List, 'verLista']] as const).map(([valor, Icono, clave]) => <button type="button" key={valor} onClick={() => setVista(valor)} aria-pressed={vista === valor} aria-label={t(`app.especies.${clave}`)} className={`mov-enlace flex h-10 w-10 items-center justify-center rounded-full focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-bosque-700 ${vista === valor ? 'bg-bosque-700 text-white' : 'text-tinta-suave'}`}><Icono size={19} aria-hidden="true" /></button>)}</div>
        </div>
      </div>
      </div>
      {cargandoFichas && <p role="status" className="mb-4 rounded-3xl bg-white p-5 text-tinta-suave">{t('app.general.cargando')}</p>}
      {errorFichas && <div role="alert" className="mb-4 rounded-3xl bg-white p-5"><p className="text-copihue">{t('app.general.errorCarga')}</p><Boton variante="secundario" className="mt-3" onClick={() => { void reintentarFichas(); }}>{t('app.general.reintentar')}</Boton></div>}
      <div ref={mosaicoRef} className={vista === 'tarjetas' ? 'mz' : 'grid gap-3'}>{resultado.map((ficha, i) => <TarjetaEspecie key={ficha._id} especieData={ficha} tamano={vista === 'tarjetas' ? tamanos[i] : undefined} />)}</div>
      {!resultado.length && !cargandoFichas && !errorFichas && <p role="status" className="rounded-3xl bg-white p-8 text-center text-tinta-suave">{t('app.especies.sinResultados')}</p>}
    </div>
    {mostrarFiltros && <FiltrosEspecies filtros={filtros} opciones={opciones} onCerrar={() => setMostrarFiltros(false)} onAplicar={nuevos => { setFiltros(nuevos); setMostrarFiltros(false); }} />}
    {isModalOpenI && <PopupHandler lateral modal type={modalType ?? 'TreeCard'} info={modalInfo} closePopup={closeModalI} />}
    <ModalReporteVisitante />
  </div>;
}
