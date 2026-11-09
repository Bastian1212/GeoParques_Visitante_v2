import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import useConfiguracion from '../../hooks/configuracion/useConfiguracion';
import { Boton, ArrowUpRight, ExternalLink, Flag, MapPin, ChevronDown } from '../ui';
import { enlaceSeguro, idEspecieValido, listaTextos, nombreEspecie, type SpeciesCard } from '../../helpers/especies/filtros';
/** Con `onIrAEspecie` (ficha junto al mapa, en computador) el botón principal guía a la especie
 *  en vez de llevar al mapa, que ya está a la vista. */
export default function PopupTreeCard({ info, closePopup, onIrAEspecie }: { info: SpeciesCard; closePopup?: () => void; onIrAEspecie?: (fichaId: string) => void }) {
  const { t } = useTranslation();
  const { setReporteProblemaActivate, setDataFichaReporteProblema } = useConfiguracion();
  const nombre = nombreEspecie(info);
  const foto = listaTextos(info.images)[0];
  const nombres = listaTextos(info.commonName).slice(1);
  const taxonomia = info.taxonomy || {};
  const rangos: Array<[keyof typeof taxonomia, string]> = [['kingdom', 'reino'], ['division', 'division'], ['class', 'clase'], ['order', 'orden'], ['family', 'familia'], ['genus', 'genero'], ['species', 'especie']];
  const conservacion = info.conservationStatus;
  const datos = [
    [t('app.ficha.familia'), taxonomia.family],
    [t('app.ficha.conservacion'), conservacion?.acronym ? `${conservacion.acronym} ${t(`app.conservacion.${conservacion.acronym}`, { defaultValue: conservacion.description || conservacion.acronym })}` : null],
    [t('app.ficha.origen'), listaTextos(info.origin).join(', ')],
    [t('app.ficha.sector'), listaTextos(info.sector).join(', ')],
  ];
  function reportar() {
    setDataFichaReporteProblema({ _idFicha: info._id, nombreCientifico: info.binomialName });
    setReporteProblemaActivate(true);
  }
  return <>
    {foto ? <img src={foto} alt={t('app.ficha.foto', { nombre })} className="h-[248px] w-full object-cover" /> : <div className="flex h-[248px] items-center justify-center bg-musgo p-6 text-tinta-suave">{t('app.ficha.sinFoto')}</div>}
    <div className="px-5 pt-6">
      <h2 className="font-display text-[44px] font-bold leading-none font-stretch-75%">{nombre}</h2>
      <p className="mt-2 text-lg italic text-tinta-suave">{info.binomialName}</p>
      <div className="mt-4 flex flex-wrap gap-2">
        {typeof info.isNative === 'boolean' && <span className="rounded-full bg-musgo px-3 py-1.5 text-sm text-bosque-900">{t(info.isNative ? 'app.ficha.nativa' : 'app.ficha.introducida')}</span>}
        {listaTextos(info.classification).map(valor => <span key={valor} className="rounded-full bg-liquen px-3 py-1.5 text-sm">{valor}</span>)}
      </div>
      {nombres.length > 0 && <p className="mt-5 text-tinta-suave">{t('app.ficha.tambienConocida', { nombres: nombres.join(', ') })}</p>}
      <dl className="my-6 grid grid-cols-2 gap-3">{datos.map(([etiqueta, valor]) => <div key={etiqueta} className="rounded-2xl bg-liquen p-4"><dt className="text-sm text-tinta-suave">{etiqueta}</dt><dd className="mt-1 wrap-break-word font-bold">{valor || '—'}</dd></div>)}</dl>
      <details className="group border-y border-borde py-4"><summary className="mov-enlace flex cursor-pointer list-none items-center justify-between gap-3 font-bold [&::-webkit-details-marker]:hidden">{t('app.ficha.taxonomia')}<ChevronDown size={18} aria-hidden="true" className="shrink-0 group-open:rotate-180 motion-safe:transition-transform motion-safe:duration-200" /></summary><dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2 text-sm">{rangos.filter(([campo]) => taxonomia[campo]).map(([campo, etiqueta]) => <div key={campo}><dt className="text-tinta-suave">{t(`app.ficha.rangos.${etiqueta}`)}</dt><dd className={['genus', 'species'].includes(campo) ? 'italic' : ''}>{taxonomia[campo]}</dd></div>)}</dl></details>
      <div className="my-5 space-y-3">{listaTextos(info.annexes).map(enlaceSeguro).filter(enlace => enlace !== null).map(enlace => <a key={enlace.href} href={enlace.href} target="_blank" rel="noopener noreferrer" className="mov-enlace flex items-center gap-2 break-all text-bosque-700 underline underline-offset-4">{t('app.ficha.paraSaberMas', { sitio: enlace.dominio })}<ExternalLink size={16} aria-hidden="true" className="shrink-0" /></a>)}</div>
      <div className="sticky bottom-0 flex gap-3 bg-white py-4">
        {idEspecieValido(info._id) && (onIrAEspecie
          ? <Boton icono={ArrowUpRight} className="flex-1" onClick={() => onIrAEspecie(info._id)}>{t('app.irAEspecie.ir')}</Boton>
          : <Boton as={Link} to={`/mapa?especie=${info._id}`} icono={MapPin} className="flex-1" onClick={closePopup}>{t('app.ficha.verEnMapa')}</Boton>)}
        <Boton variante="peligro-suave" soloIcono icono={Flag} aria-label={t('app.ficha.reportar')} onClick={reportar} />
      </div>
    </div>
  </>;
}
