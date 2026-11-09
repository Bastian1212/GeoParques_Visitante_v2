import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import useFichaArbol from '../../hooks/useFichaArboles/useFichaArbol';
import useConfiguracion from '../../hooks/configuracion/useConfiguracion';
import useSistemaTrack from '../../hooks/sistemaTrack/useSistemaTrack';
import { MapPin } from '../ui';
import { idEspecieValido, listaTextos, nombreEspecie, type SpeciesCard } from '../../helpers/especies/filtros';
export default function TarjetaEspecie({ especieData, vista = 'tarjetas' }: { especieData: SpeciesCard; vista?: string }) {
  const { t } = useTranslation();
  const { openModalI } = useFichaArbol();
  const { setDataArbolReporteProblema } = useConfiguracion();
  const { postTackVistaEspecies } = useSistemaTrack();
  const nombre = nombreEspecie(especieData);
  const imagen = listaTextos(especieData.images)[0];
  const lista = vista === 'lista';
  function abrir() {
    setDataArbolReporteProblema(null);
    openModalI(especieData, 'TreeCard');
    postTackVistaEspecies(especieData);
  }
  return <article className={`mov-tarjeta relative overflow-hidden rounded-3xl border border-borde bg-white ${lista ? 'flex items-center gap-3 p-3' : ''}`}>
    <button type="button" onClick={abrir} aria-label={t('app.especies.abrirFicha', { nombre })} className={`mov-enlace block overflow-hidden bg-musgo focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-bosque-700 ${lista ? 'h-20 w-20 shrink-0 rounded-2xl' : 'h-44 w-full'}`}>
      {imagen ? <img src={imagen} alt={t('app.ficha.foto', { nombre })} loading="lazy" className="h-full w-full object-cover" /> : <span className="p-3 text-sm">{t('app.ficha.sinFoto')}</span>}
    </button>
    <button type="button" onClick={abrir} className={`mov-enlace min-w-0 text-left focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-bosque-700 ${lista ? 'flex-1 py-1 pr-10' : 'block w-full p-4'}`}>
      <h2 className="font-display text-xl font-bold leading-tight font-stretch-75%">{nombre}</h2>
      <p className="mt-1 wrap-break-word text-sm italic text-tinta-suave">{especieData.binomialName}</p>
      {especieData.isNative === false && <span className="mt-2 inline-block rounded-full bg-musgo px-2.5 py-1 text-xs text-bosque-900">{t('app.especies.introducida')}</span>}
    </button>
    {idEspecieValido(especieData._id) && <Link to={`/mapa?especie=${especieData._id}`} aria-label={t('app.especies.verEnMapa', { nombre })} className={`mov-enlace absolute right-3 flex h-10 w-10 items-center justify-center rounded-full focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-bosque-700 ${lista ? 'top-1/2 -translate-y-1/2 bg-musgo text-bosque-700' : 'vidrio-oscuro top-3 text-white'}`}><MapPin size={19} aria-hidden="true" /></Link>}
  </article>;
}
