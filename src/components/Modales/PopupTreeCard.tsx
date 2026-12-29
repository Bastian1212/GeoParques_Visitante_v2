import { useLayoutEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import useConfiguracion from '../../hooks/configuracion/useConfiguracion';
import AyudaRango, { ExplicacionRango } from './AyudaRango';
import FotoEspecie from '../componenteEspecies/FotoEspecie';
import { Boton, ArrowUpRight, ExternalLink, Flag, MapPin, ChevronDown } from '../ui';
import { descripcionEspecie, enlaceSeguro, follajeEspecie, formaDeVida, idEspecieValido, listaTextos, nombreEspecie, type SpeciesCard } from '../../helpers/especies/filtros';
import { explicarTaxon, mismoTaxon } from '../../helpers/especies/glosarioTaxones';
import useFichaArbol from '../../hooks/useFichaArboles/useFichaArbol';
/** El mapa captura el ejemplar elegido; la ficha solo ofrece iniciar ese recorrido. */
export default function PopupTreeCard({ info, closePopup, onIrAArbol }: { info: SpeciesCard; closePopup?: () => void; onIrAArbol?: () => void }) {
  const { t, i18n } = useTranslation();
  const { fichaArbolData } = useFichaArbol();
  const { setReporteProblemaActivate, setDataFichaReporteProblema } = useConfiguracion();
  const [rangoAbierto, setRangoAbierto] = useState<string | null>(null);
  const nombre = nombreEspecie(info);
  const foto = listaTextos(info.images)[0];
  const nombres = listaTextos(info.commonName).slice(1);
  const taxonomia = info.taxonomy || {};
  const rangos: Array<[keyof typeof taxonomia, string]> = [['kingdom', 'reino'], ['division', 'division'], ['class', 'clase'], ['order', 'orden'], ['family', 'familia'], ['genus', 'genero'], ['species', 'especie']];
  const rangosVisibles = rangos.filter(([campo]) => taxonomia[campo]);
  // Explicación del grupo (Plantae, Fagaceae…) y otras especies del jardín del mismo grupo.
  const explicacionGrupo = (campo: keyof typeof taxonomia) => explicarTaxon(taxonomia[campo], i18n.resolvedLanguage ?? 'es');
  function textoGrupo(campo: keyof typeof taxonomia): string {
    // Solo en orden y familia: en reino, división o clase la lista sería casi todo el jardín.
    const conEjemplos = campo === 'order' || campo === 'family';
    const otras = (conEjemplos && Array.isArray(fichaArbolData) ? fichaArbolData as SpeciesCard[] : [])
      .filter((ficha) => ficha._id !== info._id && mismoTaxon(ficha.taxonomy?.[campo], taxonomia[campo]))
      .map((ficha) => nombreEspecie(ficha))
      .filter(Boolean);
    const ejemplos = otras.length > 4 ? t('app.ficha.enElJardinMas', { nombres: otras.slice(0, 4).join(', '), count: otras.length - 4 }) : otras.join(', ');
    return [explicacionGrupo(campo), otras.length ? t('app.ficha.enElJardin', { nombres: ejemplos }) : ''].filter(Boolean).join(' ');
  }
  const forma = formaDeVida(info);
  const descripcion = descripcionEspecie(info, i18n.resolvedLanguage ?? 'es');
  // La descripción se muestra en 4 líneas; «Leer más» aparece solo si el texto se cortó.
  // Se guarda el _id de la ficha abierta para que otra ficha empiece cerrada.
  const [descripcionAbiertaDe, setDescripcionAbiertaDe] = useState<string | null>(null);
  const descripcionAbierta = descripcionAbiertaDe === info._id;
  const parrafoDescripcion = useRef<HTMLParagraphElement>(null);
  const [descripcionCortada, setDescripcionCortada] = useState(false);
  useLayoutEffect(() => {
    const parrafo = parrafoDescripcion.current;
    if (parrafo && !descripcionAbierta) setDescripcionCortada(parrafo.scrollHeight > parrafo.clientHeight + 1);
  }, [descripcion?.texto, descripcionAbierta]);
  // Endémica implica nativa: reemplaza la etiqueta «nativa» (salvo datos contradictorios).
  const endemica = info.isEndemic === true && info.isNative !== false;
  // Si hay forma de vida, las etiquetas de follaje de classification la repetirían.
  const follaje = new Set(forma ? follajeEspecie(info) : []);
  const etiquetas = listaTextos(info.classification).filter(valor => !follaje.has(valor));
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
    <FotoEspecie src={foto} alt={t('app.ficha.foto', { nombre })} cargaDiferida={false} tamanoIcono={36} className="h-[248px] w-full" textoRespaldo={t(foto ? 'app.ficha.fotoNoDisponible' : 'app.ficha.sinFoto')} />
    <div className="px-5 pt-6">
      <h2 className="font-display text-[44px] font-bold leading-none font-stretch-75%">{nombre}</h2>
      <p className="mt-2 text-lg italic text-tinta-suave">{info.binomialName}</p>
      <div className="mt-4 flex flex-wrap gap-2">
        {forma && <span className="rounded-full bg-musgo px-3 py-1.5 text-sm text-bosque-900">{t(`app.ficha.formasDeVida.${forma}`)}</span>}
        {endemica
          ? <span className="rounded-full bg-bosque-700 px-3 py-1.5 text-sm font-semibold text-white">{t('app.ficha.endemica')}</span>
          : typeof info.isNative === 'boolean' && <span className="rounded-full bg-musgo px-3 py-1.5 text-sm text-bosque-900">{t(info.isNative ? 'app.ficha.nativa' : 'app.ficha.introducida')}</span>}
        {etiquetas.map(valor => <span key={valor} className="rounded-full bg-liquen px-3 py-1.5 text-sm">{valor}</span>)}
      </div>
      {nombres.length > 0 && <p className="mt-5 text-tinta-suave">{t('app.ficha.tambienConocida', { nombres: nombres.join(', ') })}</p>}
      {/* lang marca el idioma real del texto: si falta la traducción se muestra el otro idioma. */}
      {descripcion && <div className="mt-3">
        <p ref={parrafoDescripcion} id={`descripcion-${info._id}`} lang={descripcion.idioma} className={`text-pretty leading-relaxed text-tinta-suave ${descripcionAbierta ? '' : 'line-clamp-4'}`}>{descripcion.texto}</p>
        {(descripcionCortada || descripcionAbierta) && <button type="button" aria-expanded={descripcionAbierta} aria-controls={`descripcion-${info._id}`} onClick={() => setDescripcionAbiertaDe(descripcionAbierta ? null : info._id)} className="mov-enlace mt-1 font-bold text-bosque-700 underline underline-offset-4">{t(descripcionAbierta ? 'app.ficha.leerMenos' : 'app.ficha.leerMas')}</button>}
      </div>}
      <dl className="my-6 grid grid-cols-2 gap-3">{datos.map(([etiqueta, valor]) => <div key={etiqueta} className="rounded-2xl bg-liquen p-4"><dt className="text-sm text-tinta-suave">{etiqueta}</dt><dd className="mt-1 wrap-break-word font-bold">{valor || '—'}</dd></div>)}</dl>
      <details className="group border-y border-borde py-4"><summary className="mov-enlace flex cursor-pointer list-none items-center justify-between gap-3 font-bold [&::-webkit-details-marker]:hidden">{t('app.ficha.taxonomia')}<ChevronDown size={18} aria-hidden="true" className="shrink-0 group-open:rotate-180 motion-safe:transition-transform motion-safe:duration-200" /></summary>
        {/* Escalera de una columna: una línea une los rangos de lo general (reino) a lo específico
            (especie, el punto lleno). El nombre de cada rango se puede tocar y explica en lenguaje
            simple qué es, con el valor de esta especie como ejemplo; una burbuja a la vez. */}
        <p className="mt-2 text-xs text-tinta-suave">{t('app.ficha.taxonomiaPista')}</p>
        {/* Puntos y línea son pseudo-elementos (un <dl> solo admite filas con <dt>/<dd>): cada fila
            dibuja su punto y el tramo de línea hasta el punto de la siguiente, así la línea
            termina en la especie aunque haya una explicación abierta. */}
        <dl className="mt-3 text-sm">
          {rangosVisibles.map(([campo, etiqueta], indice) => {
            const esEspecie = indice === rangosVisibles.length - 1;
            return <div key={campo} className={`relative grid grid-cols-[6rem_minmax(0,1fr)] items-baseline gap-x-3 py-1.5 pl-5 before:absolute before:rounded-full before:content-[''] ${esEspecie ? 'before:left-0 before:top-[12.5px] before:h-[7px] before:w-[7px] before:bg-bosque-700' : "before:left-px before:top-[13.5px] before:h-[5px] before:w-[5px] before:bg-borde after:absolute after:-bottom-3 after:left-[3px] after:top-[18.5px] after:w-px after:bg-borde after:content-['']"}`}>
              <dt>
                <AyudaRango
                  etiqueta={t(`app.ficha.rangos.${etiqueta}`)}
                  pregunta={t(`app.ficha.rangosAyuda.${etiqueta}.pregunta`)}
                  abierta={rangoAbierto === campo}
                  onCambiar={(abierta) => setRangoAbierto(abierta ? campo : null)}
                  idExplicacion={`ayuda-rango-${campo}`}
                />
              </dt>
              <dd className={`wrap-break-word ${['genus', 'species'].includes(campo) ? 'italic' : ''} ${esEspecie ? 'font-bold text-bosque-900' : ''}`}>
                {/* El grupo (Plantae, Fagaceae…) también se puede tocar si tiene explicación en el glosario. */}
                {explicacionGrupo(campo)
                  ? <AyudaRango
                    tono="valor"
                    etiqueta={taxonomia[campo] ?? ''}
                    pregunta={t('app.ficha.queEsGrupo', { grupo: taxonomia[campo] })}
                    abierta={rangoAbierto === `${campo}:grupo`}
                    onCambiar={(abierta) => setRangoAbierto(abierta ? `${campo}:grupo` : null)}
                    idExplicacion={`ayuda-rango-${campo}`}
                  />
                  : taxonomia[campo]}
              </dd>
              <ExplicacionRango
                id={`ayuda-rango-${campo}`}
                {...(rangoAbierto === `${campo}:grupo`
                  ? { pregunta: taxonomia[campo] ?? '', texto: textoGrupo(campo) }
                  : { pregunta: t(`app.ficha.rangosAyuda.${etiqueta}.pregunta`), texto: t(`app.ficha.rangosAyuda.${etiqueta}.texto`, { valor: taxonomia[campo] }) })}
                abierta={rangoAbierto === campo || rangoAbierto === `${campo}:grupo`}
              />
            </div>;
          })}
        </dl></details>
      <div className="my-5 space-y-3">{listaTextos(info.annexes).map(enlaceSeguro).filter(enlace => enlace !== null).map(enlace => <a key={enlace.href} href={enlace.href} target="_blank" rel="noopener noreferrer" className="mov-enlace flex items-center gap-2 break-all text-bosque-700 underline underline-offset-4">{t('app.ficha.paraSaberMas', { sitio: enlace.dominio })}<ExternalLink size={16} aria-hidden="true" className="shrink-0" /></a>)}</div>
      <div className="sticky -bottom-[calc(20px+env(safe-area-inset-bottom))] -mb-[calc(20px+env(safe-area-inset-bottom))] pb-[calc(16px+env(safe-area-inset-bottom))] flex gap-3 bg-white pt-4">
        {onIrAArbol
          ? <Boton icono={ArrowUpRight} className="flex-1" onClick={onIrAArbol}>{t('app.irAEspecie.irArbol')}</Boton>
          : idEspecieValido(info._id) && <Boton as={Link} to={`/mapa?especie=${info._id}`} icono={MapPin} className="flex-1" onClick={closePopup}>{t('app.ficha.verEnMapa')}</Boton>}
        <Boton variante="peligro-suave" soloIcono icono={Flag} aria-label={t('app.ficha.reportar')} onClick={reportar} />
      </div>
    </div>
  </>;
}
