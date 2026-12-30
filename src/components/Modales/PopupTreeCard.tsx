import { useLayoutEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import useConfiguracion from '../../hooks/configuracion/useConfiguracion';
import EstadoConservacion from './EstadoConservacion';
import AyudaRango, { ExplicacionRango } from './AyudaRango';
import FotoEspecie from '../componenteEspecies/FotoEspecie';
import { Boton, ArrowUpRight, ExternalLink, Flag, MapPin } from '../ui';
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
  const rasgos = [
    forma && t(`app.ficha.formasDeVida.${forma}`),
    endemica ? t('app.ficha.endemica') : typeof info.isNative === 'boolean' && t(info.isNative ? 'app.ficha.nativa' : 'app.ficha.introducida'),
    ...etiquetas,
  ].filter((rasgo): rasgo is string => typeof rasgo === 'string' && rasgo !== '');
  const enlaces = listaTextos(info.annexes).map(enlaceSeguro).filter(enlace => enlace !== null);
  // La familia no se repite aquí: está siempre a la vista en la clasificación.
  const datos = [
    [t('app.ficha.origen'), listaTextos(info.origin).join(', ')],
    [t('app.ficha.sector'), listaTextos(info.sector).join(', ')],
  ].filter(([, valor]) => valor);
  function reportar() {
    setDataFichaReporteProblema({ _idFicha: info._id, nombreCientifico: info.binomialName });
    setReporteProblemaActivate(true);
  }
  return <>
    <div className="relative isolate overflow-hidden bg-bosque-900">
      <FotoEspecie src={foto} alt={t('app.ficha.foto', { nombre })} cargaDiferida={false} tamanoIcono={36} className="h-[min(360px,50vh)] w-full [span&]:justify-start! [span&]:bg-bosque-700! [span&]:px-20! [span&]:pt-8! [span&]:text-white! [span&>svg]:text-white/60!" textoRespaldo={t(foto ? 'app.ficha.fotoNoDisponible' : 'app.ficha.sinFoto')} />
      <div className="absolute inset-x-0 bottom-0 bg-linear-to-t from-bosque-900/95 via-bosque-900/70 to-transparent px-5 pb-5 pt-24 text-white">
        <h2 className="text-balance wrap-break-word font-display text-[clamp(44px,14vw,60px)] font-extrabold leading-[0.94] tracking-[-0.03em] font-stretch-75%">{nombre}</h2>
        <p className="mt-2 text-lg italic">{info.binomialName}</p>
      </div>
    </div>
    <div className="px-5 pt-6">
      {rasgos.length > 0 && <p className="text-pretty text-lg font-bold leading-snug text-bosque-700">{rasgos.map((rasgo, i) => (i ? rasgo[0].toLocaleLowerCase() + rasgo.slice(1) : rasgo)).join(', ')}</p>}
      {nombres.length > 0 && <p className="mt-3 text-tinta-suave">{t('app.ficha.tambienConocida', { nombres: nombres.join(', ') })}</p>}
      {/* lang marca el idioma real del texto: si falta la traducción se muestra el otro idioma. */}
      {descripcion && <div className="mt-3">
        <p ref={parrafoDescripcion} id={`descripcion-${info._id}`} lang={descripcion.idioma} className={`text-pretty leading-relaxed text-tinta-suave ${descripcionAbierta ? '' : 'line-clamp-4'}`}>{descripcion.texto}</p>
        {(descripcionCortada || descripcionAbierta) && <button type="button" aria-expanded={descripcionAbierta} aria-controls={`descripcion-${info._id}`} onClick={() => setDescripcionAbiertaDe(descripcionAbierta ? null : info._id)} className="mov-enlace mt-1 font-bold text-bosque-700 underline underline-offset-4">{t(descripcionAbierta ? 'app.ficha.leerMenos' : 'app.ficha.leerMas')}</button>}
      </div>}
      <dl className="mt-8">
        {conservacion?.acronym && <EstadoConservacion key={info._id} sigla={conservacion.acronym} descripcion={conservacion.description} />}
        {datos.map(([etiqueta, valor]) => <div key={etiqueta} className="flex items-baseline justify-between gap-6 border-t border-borde py-4">
          <dt className="shrink-0 text-tinta-suave">{etiqueta}</dt><dd className="min-w-0 wrap-break-word text-right text-lg font-bold">{valor}</dd>
        </div>)}
      </dl>
    </div>
    {/* Un sendero que baja de lo general (reino) a lo específico (especie): la letra crece al acercarse al
        árbol. El nombre de cada rango y el grupo se pueden tocar y explican en simple qué son. */}
    {rangosVisibles.length > 0 && <section aria-labelledby={`taxonomia-${info._id}`} className="mt-4 bg-bosque-900 px-5 pb-8 pt-9 text-white">
      <h3 id={`taxonomia-${info._id}`} className="text-balance font-display text-[34px] font-extrabold leading-none tracking-[-0.02em] font-stretch-75%">{t('app.ficha.taxonomia')}</h3>
      <p className="mt-2 text-white/80">{t('app.ficha.taxonomiaPista')}</p>
      {/* Puntos y línea son pseudo-elementos (un <dl> solo admite filas con <dt>/<dd>): cada fila dibuja
          su punto y el tramo hasta el siguiente, así la línea llega a la especie aunque haya una
          explicación abierta. */}
      <dl className="mt-6">
        {rangosVisibles.map(([campo, etiqueta], indice) => {
          const esEspecie = indice === rangosVisibles.length - 1;
          return <div key={campo} className={`relative pl-9 before:absolute before:z-1 before:rounded-full before:content-[''] ${esEspecie ? 'before:left-0 before:top-0.5 before:h-5 before:w-5 before:bg-ambar' : "pb-5 before:left-[3px] before:top-[5px] before:h-3.5 before:w-3.5 before:border-3 before:border-ambar before:bg-bosque-900 after:absolute after:bottom-[-5px] after:left-2 after:top-3 after:w-1 after:bg-ambar after:content-['']"}`}>
            <dt className="leading-6">
              <AyudaRango
                etiqueta={t(`app.ficha.rangos.${etiqueta}`)}
                pregunta={t(`app.ficha.rangosAyuda.${etiqueta}.pregunta`)}
                abierta={rangoAbierto === campo}
                onCambiar={(abierta) => setRangoAbierto(abierta ? campo : null)}
                idExplicacion={`ayuda-rango-${campo}`}
              />
            </dt>
            <dd style={{ fontSize: esEspecie ? 38 : 21 + indice * 2 }} className={`mt-0.5 wrap-break-word font-display font-bold leading-[1.1] font-stretch-75% ${['genus', 'species'].includes(campo) ? 'italic' : ''} ${esEspecie ? 'text-ambar' : ''}`}>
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
      </dl>
    </section>}
    {enlaces.length > 0 && <div className="space-y-3 px-5 pb-2 pt-6">{enlaces.map(enlace => <a key={enlace.href} href={enlace.href} target="_blank" rel="noopener noreferrer" className="mov-enlace flex items-center gap-2 break-all text-bosque-700 underline underline-offset-4">{t('app.ficha.paraSaberMas', { sitio: enlace.dominio })}<ExternalLink size={16} aria-hidden="true" className="shrink-0" /></a>)}</div>}
    {/* Hijo directo de la hoja: así queda a la vista durante todo el recorrido de la ficha. */}
    <div className="sticky z-10 -bottom-[calc(20px+env(safe-area-inset-bottom))] -mb-[calc(20px+env(safe-area-inset-bottom))] pb-[calc(16px+env(safe-area-inset-bottom))] flex gap-3 bg-white px-5 pt-4">
        {onIrAArbol
          ? <Boton icono={ArrowUpRight} className="flex-1" onClick={onIrAArbol}>{t('app.irAEspecie.irArbol')}</Boton>
          : idEspecieValido(info._id) && <Boton as={Link} to={`/mapa?especie=${info._id}`} icono={MapPin} className="flex-1" onClick={closePopup}>{t('app.ficha.verEnMapa')}</Boton>}
        <Boton variante="peligro-suave" soloIcono icono={Flag} aria-label={t('app.ficha.reportar')} onClick={reportar} />
    </div>
  </>;
}
