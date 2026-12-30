import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import jardin from '../assets/jardin1.jpg';
import useConfiguracion from '../hooks/configuracion/useConfiguracion';
import Matasellos from '../components/sugerencias/Matasellos';
import { Boton, ExternalLink } from '../components/ui';

type Campo = 'experiencia' | 'parque' | 'opinion' | 'correo';
const ORDEN: Campo[] = ['experiencia', 'parque', 'opinion', 'correo'];
const ENCUESTA = 'https://docs.google.com/forms/d/e/1FAIpQLSfDzqB6noFrHrkphnUDnOywpeN7nnYrYE5wFwQbrAvd4t4edg/viewform?usp=sf_link';
const ENLACE = 'mov-enlace font-bold underline decoration-1 underline-offset-4 hover:decoration-2 focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-bosque-900';

function ErrorCampo({ id, texto }: { id: string; texto?: string }) {
  return texto ? <p id={id} className="mov-feedback mt-2 font-bold text-[#7a1024]">{texto}</p> : null;
}

/** El reverso de la postal de Inicio: se escribe, se manda y la estampilla queda timbrada. */
export default function PaginaSugerencias() {
  const { t } = useTranslation();
  const { gustoExperienciaGeoParques, setGustoExperienciaGeoParques, gustoParque, setGustoParque, correoPersona, setCorreoPersona, opinion, setOpinoion, postSugerencia } = useConfiguracion();
  const bloqueo = useRef(false);
  const formulario = useRef<HTMLFormElement>(null);
  const titulo = useRef<HTMLHeadingElement>(null);
  const [enviando, setEnviando] = useState(false);
  const [errores, setErrores] = useState<Partial<Record<Campo, string>>>({});
  const [fallo, setFallo] = useState(false);
  const [enviada, setEnviada] = useState<{ texto: string; fecha: Date } | null>(null);

  useEffect(() => {
    if (!enviada) return;
    window.scrollTo({ top: 0, behavior: 'instant' });
    titulo.current?.focus({ preventScroll: true });
  }, [enviada]);

  const corregir = (campo: Campo) => setErrores((actuales) => ({ ...actuales, [campo]: undefined }));

  async function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    if (bloqueo.current) return;
    const correo = correoPersona.trim();
    const faltan: Partial<Record<Campo, string>> = {
      ...(gustoExperienciaGeoParques === null && { experiencia: t('app.sugerencias.faltaRespuesta') }),
      ...(gustoParque === null && { parque: t('app.sugerencias.faltaRespuesta') }),
      ...(!opinion.trim() && { opinion: t('app.sugerencias.faltaComentario') }),
      ...(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo) && { correo: t(correo ? 'app.sugerencias.correoInvalido' : 'app.sugerencias.faltaCorreo') }),
    };
    setErrores(faltan);
    setFallo(false);
    const primero = ORDEN.find((campo) => faltan[campo]);
    if (primero) { formulario.current?.querySelector<HTMLElement>(`[name="${primero}"]`)?.focus(); return; }
    bloqueo.current = true; setEnviando(true);
    try {
      if (await postSugerencia() !== true) throw new Error('suggestion-failed');
      setEnviada({ texto: opinion.trim(), fecha: new Date() });
      setCorreoPersona(''); setGustoExperienciaGeoParques(null); setGustoParque(null); setOpinoion('');
    } catch { setFallo(true); }
    finally { bloqueo.current = false; setEnviando(false); }
  }

  const preguntas = [
    { campo: 'experiencia', texto: t('sugerencia.textoInput.textoExperiencia'), valor: gustoExperienciaGeoParques, cambiar: setGustoExperienciaGeoParques },
    { campo: 'parque', texto: t('sugerencia.textoInput.textoParque'), valor: gustoParque, cambiar: setGustoParque },
  ] as const;

  return (
    <section className="relative isolate grid min-h-svh bg-ambar text-bosque-900 md:place-items-center md:bg-bosque-900 md:px-6 md:pb-[calc(120px+env(safe-area-inset-bottom))] md:pt-12 lg:pb-10 lg:pt-28">
      <img src={jardin} alt="" decoding="async" className="absolute inset-0 -z-10 hidden h-full w-full object-cover md:block" />
      <div className="mov-panel relative w-full bg-ambar px-6 pb-[calc(124px+env(safe-area-inset-bottom))] pt-[calc(28px+env(safe-area-inset-top))] md:max-w-2xl md:p-10 md:shadow-[0_24px_60px_rgb(8_18_13/0.4)] lg:max-w-[1120px] lg:p-12">
        <div aria-hidden="true" className="absolute right-6 top-[calc(28px+env(safe-area-inset-top))] w-[84px] md:right-10 md:top-10 md:w-[112px] lg:right-12 lg:top-12 lg:w-[128px]">
          <span className="estampilla block rotate-4">
            <span className="grid place-items-center bg-bosque-900"><span className="aspect-square w-[78%] bg-ambar [mask:url(/safari-pinned-tab.svg)_center/contain_no-repeat]" /></span>
          </span>
          {enviada && <Matasellos fecha={enviada.fecha} />}
        </div>
        <form ref={formulario} noValidate onSubmit={enviar} aria-labelledby="titulo-sugerencias">
          <fieldset disabled={enviando} className="lg:grid lg:min-h-[540px] lg:grid-cols-[1.3fr_1fr]">
            <div className="flex flex-col lg:pr-12">
              <h1 ref={titulo} id="titulo-sugerencias" tabIndex={-1} className="min-h-[106px] text-balance pr-[100px] font-display text-[clamp(40px,12.6vw,60px)] font-extrabold leading-[0.94] tracking-[-0.03em] outline-hidden font-stretch-75% md:pr-[140px] lg:min-h-0 lg:pr-0">
                {t(enviada ? 'app.sugerencias.gracias' : 'sugerencia.texto.textoH2')}
              </h1>
              {enviada ? (
                <p className="renglones mt-14 line-clamp-6 min-h-44 md:mt-28 lg:mt-8 whitespace-pre-line break-words">{enviada.texto}</p>
              ) : (
                <>
                  <p className="mt-5 text-pretty text-lg leading-normal md:pr-[140px] lg:max-w-[30em] lg:pr-0">{t('sugerencia.texto.textoP')}</p>
                  <div className="mt-8 space-y-4">
                    {preguntas.map(({ campo, texto, valor, cambiar }) => (
                      <div key={campo}>
                        <div role="radiogroup" aria-labelledby={`pregunta-${campo}`} aria-describedby={errores[campo] ? `error-${campo}` : undefined} aria-required="true" className="flex items-center justify-between gap-4">
                          <p id={`pregunta-${campo}`} className="text-pretty text-lg font-bold leading-snug">{texto}</p>
                          <div className="flex shrink-0 gap-2">
                            {[true, false].map((opcion) => (
                              <label key={String(opcion)} className="mov-control relative grid h-12 min-w-16 cursor-pointer place-items-center rounded-full border-2 border-bosque-900 px-4 text-lg font-bold hover:bg-bosque-900/10 has-checked:bg-bosque-900 has-checked:text-white has-focus-visible:outline-solid has-focus-visible:outline-3 has-focus-visible:outline-offset-3 has-focus-visible:outline-bosque-900">
                                <input type="radio" name={campo} checked={valor === opcion} onChange={() => { cambiar(opcion); corregir(campo); }} className="absolute inset-0 cursor-pointer appearance-none rounded-full outline-hidden" />
                                {t(opcion ? 'sugerencia.check.checkSi' : 'sugerencia.check.checkNo')}
                              </label>
                            ))}
                          </div>
                        </div>
                        <ErrorCampo id={`error-${campo}`} texto={errores[campo]} />
                      </div>
                    ))}
                  </div>
                  <label htmlFor="opinion" className="mt-8 text-lg font-bold">{t('sugerencia.textoInput.textoComentarios')}</label>
                  <textarea id="opinion" name="opinion" rows={4} maxLength={2000} value={opinion} onChange={(evento) => { setOpinoion(evento.target.value); corregir('opinion'); }} aria-required="true" aria-invalid={Boolean(errores.opinion)} aria-describedby={errores.opinion ? 'error-opinion' : undefined} className="renglones w-full resize-none lg:min-h-44 lg:flex-1" />
                  <ErrorCampo id="error-opinion" texto={errores.opinion} />
                </>
              )}
            </div>
            <div className="mt-8 flex flex-col justify-end lg:mt-0 lg:border-l-2 lg:border-bosque-900/35 lg:pl-12 lg:pt-52">
              <p className="mb-6 hidden border-b-2 border-bosque-900/60 pb-2 text-xl lg:block">{t('app.sugerencias.para')}</p>
              {enviada ? (
                <div className="flex flex-col items-start gap-4">
                  <p className="text-lg">{t('app.sugerencias.enviado')}</p>
                  <Boton as={Link} to="/" tamano="lg" className="w-full bg-bosque-900!">{t('app.sugerencias.volverInicio')}</Boton>
                  <button type="button" onClick={() => setEnviada(null)} className={`${ENLACE} min-h-11 self-center`}>{t('app.sugerencias.otra')}</button>
                </div>
              ) : (
                <>
                  <label htmlFor="correo" className="text-lg font-bold">{t('sugerencia.textoInput.textoCorreo')}</label>
                  <input id="correo" name="correo" type="email" inputMode="email" maxLength={254} autoComplete="email" value={correoPersona} onChange={(evento) => { setCorreoPersona(evento.target.value); corregir('correo'); }} aria-required="true" aria-invalid={Boolean(errores.correo)} aria-describedby={errores.correo ? 'error-correo' : undefined} className="h-12 w-full border-b-2 border-bosque-900/60 bg-transparent text-xl caret-bosque-900 outline-hidden transition-[border-color,box-shadow] focus:border-bosque-900 focus:shadow-[0_2px_0_var(--color-bosque-900)] autofill:shadow-[inset_0_0_0_60px_var(--color-ambar)]" />
                  <ErrorCampo id="error-correo" texto={errores.correo} />
                  <Boton type="submit" tamano="lg" className="mt-8 w-full bg-bosque-900!">{t(enviando ? 'app.reporte.enviando' : 'sugerencia.textoBoton.botonEnviar')}</Boton>
                  {fallo && <p role="alert" className="mov-feedback mt-3 font-bold text-[#7a1024]">{t('app.sugerencias.error')}</p>}
                  <a href={ENCUESTA} target="_blank" rel="noopener noreferrer" className={`${ENLACE} mt-6 text-pretty text-[15px] font-normal! leading-normal`}>{t('sugerencia.textoBoton.botonAgendar')}<ExternalLink size={14} aria-hidden="true" className="ml-1.5 inline" /></a>
                </>
              )}
            </div>
          </fieldset>
        </form>
      </div>
    </section>
  );
}
