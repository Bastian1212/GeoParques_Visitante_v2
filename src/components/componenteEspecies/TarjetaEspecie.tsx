import type { CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import useFichaArbol from '../../hooks/useFichaArboles/useFichaArbol';
import useConfiguracion from '../../hooks/configuracion/useConfiguracion';
import useSistemaTrack from '../../hooks/sistemaTrack/useSistemaTrack';
import { MapPin } from '../ui';
import FotoEspecie from './FotoEspecie';
import './mosaico.css';
import { amenazaEspecie, idEspecieValido, listaTextos, nombreEspecie, type SpeciesCard } from '../../helpers/especies/filtros';

export type TamanoTarjeta = CSSProperties & Record<'--c2' | '--c3' | '--f3' | '--c4' | '--f4', number>;

/** Una especie del catálogo: con `tamano` es una pieza del mosaico; sin él, una fila de la lista. */
export default function TarjetaEspecie({ especieData, tamano }: { especieData: SpeciesCard; tamano?: TamanoTarjeta }) {
  const { t } = useTranslation();
  const { openModalI } = useFichaArbol();
  const { setDataArbolReporteProblema } = useConfiguracion();
  const { postTackVistaEspecies } = useSistemaTrack();
  const nombre = nombreEspecie(especieData);
  const imagen = listaTextos(especieData.images)[0];
  const enMapa = idEspecieValido(especieData._id) ? `/mapa?especie=${especieData._id}` : null;
  function abrir() {
    setDataArbolReporteProblema(null);
    openModalI(especieData, 'TreeCard');
    postTackVistaEspecies(especieData);
  }
  if (tamano) {
    const amenaza = amenazaEspecie(especieData);
    const introducida = especieData.isNative === false && t('app.especies.introducida');
    const estado = amenaza && t(`app.conservacion.${amenaza}`);
    const dato = introducida && estado ? `${introducida}, ${estado.toLocaleLowerCase()}` : introducida || estado;
    return <article className="mz-tarjeta" style={tamano} data-ancha={tamano['--c2'] === 2 || undefined}>
      <FotoEspecie src={imagen} alt="" className="mz-foto" tamanoIcono={40} />
      <div className="mz-texto">
        <h2><button type="button" onClick={abrir} aria-label={t('app.especies.abrirFicha', { nombre })} className="mz-abrir">{nombre}</button></h2>
        <p className="italic">{especieData.binomialName}</p>
        {dato && <p className="mz-dato">{dato}</p>}
      </div>
      {enMapa && <Link to={enMapa} aria-label={t('app.especies.verEnMapa', { nombre })} className="mz-mapa mov-control vidrio-oscuro"><MapPin size={20} aria-hidden="true" /></Link>}
    </article>;
  }
  return <article className="mov-tarjeta relative flex items-center gap-3 overflow-hidden rounded-3xl border border-borde bg-white p-3">
    <button type="button" onClick={abrir} aria-label={t('app.especies.abrirFicha', { nombre })} className="mov-enlace block h-20 w-20 shrink-0 overflow-hidden rounded-2xl bg-musgo focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-bosque-700">
      <FotoEspecie src={imagen} alt={t('app.ficha.foto', { nombre })} className="h-full w-full" tamanoIcono={22} />
    </button>
    <button type="button" onClick={abrir} className="mov-enlace min-w-0 flex-1 py-1 pr-10 text-left focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-bosque-700">
      <h2 className="font-display text-xl font-bold leading-tight font-stretch-75%">{nombre}</h2>
      <p className="mt-1 wrap-break-word text-sm italic text-tinta-suave">{especieData.binomialName}</p>
      {especieData.isNative === false && <span className="mt-2 inline-block rounded-full bg-musgo px-2.5 py-1 text-xs text-bosque-900">{t('app.especies.introducida')}</span>}
    </button>
    {enMapa && <Link to={enMapa} aria-label={t('app.especies.verEnMapa', { nombre })} className="mov-enlace absolute right-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-musgo text-bosque-700 focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-bosque-700"><MapPin size={19} aria-hidden="true" /></Link>}
  </article>;
}
