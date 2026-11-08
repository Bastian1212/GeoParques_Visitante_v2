import { useEffect, useRef, useState, type FormEvent } from 'react';
import Cookies from 'js-cookie';
import { useTranslation } from 'react-i18next';
import jardin from '../../assets/jardin1.jpg';
import useConfiguracion from '../../hooks/configuracion/useConfiguracion';
import useSistemaTrack from '../../hooks/sistemaTrack/useSistemaTrack';
import { Boton, X } from '../ui';
const DISCAPACIDADES = [['ninguna', 'Ninguna'], ['visual', 'Visual'], ['auditiva', 'Auditiva'], ['motriz', 'Motriz'], ['otra', 'Otra'], ['prefieroNoDecirlo', 'Prefiero no decirlo']];
export default function ModalEncuestaInicial() {
  const { t } = useTranslation();
  const { getOrCreateUserId } = useSistemaTrack();
  const { discapacidad, setDiscapacidad, rangoEtario, setRangoEtario, genero, setGenero, cantidadAcompanantes, setCantidadAcompanantes, aceptoCookies, setAceptoCookies, postEncuestaInicial, idioma, selectIdiomaI18neEncuesta, setEncuestaInicialActivate } = useConfiguracion();
  const [enLugar, setEnLugar] = useState(true);
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState(false);
  const dialogo = useRef<HTMLDialogElement>(null);
  const bloqueo = useRef(false);
  useEffect(() => {
    if (Cookies.get('encuestaInicialActivate') !== 'true' && Cookies.get('desactivarEncuestaTemporal') !== 'true') dialogo.current?.showModal();
  }, []);
  function terminar() {
    Cookies.set('encuestaInicialActivate', 'true', { expires: aceptoCookies ? 360 : 1 });
    if (!enLugar) Cookies.set('desactivarEncuestaTemporal', 'true', { expires: 1 });
    setEncuestaInicialActivate(false);
    dialogo.current?.close();
  }
  async function aceptar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    if (bloqueo.current) return;
    if (!aceptoCookies) { Cookies.set('userId', 'Anonimo', { expires: 1 }); await getOrCreateUserId(); terminar(); return; }
    if (!enLugar) { terminar(); return; }
    bloqueo.current = true; setEnviando(true); setError(false);
    try { if (await postEncuestaInicial() !== true) throw new Error('survey-failed'); terminar(); }
    catch { setError(true); }
    finally { bloqueo.current = false; setEnviando(false); }
  }
  function cambiarDiscapacidad(valor: string, seleccionado: boolean) {
    setDiscapacidad((actual: string[]) => {
      if (!seleccionado) return actual.filter(item => item !== valor);
      if (valor === 'Ninguna' || valor === 'Prefiero no decirlo') return [valor];
      return [...actual.filter(item => item !== 'Ninguna' && item !== 'Prefiero no decirlo'), valor];
    });
  }
  return <dialog ref={dialogo} id="my_modal_4" aria-labelledby="titulo-encuesta" className="mov-dialogo m-auto max-h-[90svh] w-[calc(100%-32px)] max-w-2xl overflow-y-auto rounded-3xl bg-white p-0 text-tinta backdrop:bg-black/50"><div className="max-w-3xl bg-white p-0 text-tinta"><img src={jardin} alt="" className="h-40 w-full object-cover" /><div className="p-6"><div className="flex items-start justify-between gap-3"><h2 id="titulo-encuesta" className="font-display text-3xl font-bold">{t('textoEncuesta.titulo')}</h2><Boton variante="secundario" soloIcono icono={X} aria-label={t('textoConfiguracion.boton.cancelar')} disabled={enviando} onClick={() => dialogo.current?.close()} /></div><p className="my-4 text-tinta-suave">{t('textoEncuesta.subtitulo')}</p>
    <form onSubmit={aceptar}>
      <fieldset disabled={enviando} className="space-y-5">
        <label className="block"><span className="mb-2 block font-bold">{t('textoEncuesta.idioma')}</span><select value={idioma} onChange={evento => selectIdiomaI18neEncuesta(evento.target.value)} className="mov-feedback h-12 w-full rounded-2xl border border-borde bg-liquen px-3"><option value="es">{t('textoEncuesta.idiomaSelect.es')}</option><option value="en">{t('textoEncuesta.idiomaSelect.en')}</option></select></label>
        <fieldset><legend className="mb-2 font-bold">{t('textoEncuesta.enLugar')}</legend><div className="flex gap-6">{[true, false].map(valor => <label key={String(valor)} className="flex items-center gap-2"><input type="radio" name="en-lugar" checked={enLugar === valor} onChange={() => setEnLugar(valor)} className="h-5 w-5 accent-bosque-700" />{t(valor ? 'textoEncuesta.si' : 'textoEncuesta.no')}</label>)}</div></fieldset>
        {enLugar && <>
          <label className="block"><span className="mb-2 block font-bold">{t('textoEncuesta.rangoEtario')}</span><select value={rangoEtario} onChange={evento => setRangoEtario(evento.target.value)} className="mov-feedback h-12 w-full rounded-2xl border border-borde bg-liquen px-3"><option value="">{t('textoEncuesta.textoSeleccionar')}</option>{['1-5', '6-12', '13-17', '18-25', '26-35', '36-45', '46-55', '56+'].map(valor => <option key={valor}>{valor}</option>)}</select></label>
          <label className="block"><span className="mb-2 block font-bold">{t('textoEncuesta.genero')}</span><select value={genero} onChange={evento => setGenero(evento.target.value)} className="mov-feedback h-12 w-full rounded-2xl border border-borde bg-liquen px-3"><option value="">{t('textoEncuesta.textoSeleccionar')}</option>{[['masculino', 'Masculino'], ['femenino', 'Femenino'], ['otro', 'Otro'], ['prefieroNoDecirlo', 'Prefiero no decirlo']].map(([clave, valor]) => <option key={valor} value={valor}>{t(`textoEncuesta.generoType.${clave}`)}</option>)}</select></label>
          <fieldset><legend className="mb-3 font-bold">{t('textoEncuesta.discapacidad')}</legend><div className="grid gap-3 sm:grid-cols-2">{DISCAPACIDADES.map(([clave, valor]) => <label key={valor} className="flex items-center gap-2"><input type="checkbox" checked={discapacidad.includes(valor)} onChange={evento => cambiarDiscapacidad(valor, evento.target.checked)} className="h-5 w-5 accent-bosque-700" />{t(`textoEncuesta.tipoDiscapacidad.${clave}`)}</label>)}</div></fieldset>
          <label className="block"><span className="mb-2 block font-bold">{t('textoEncuesta.acompanantes')}</span><input type="number" min={0} max={100} step={1} value={cantidadAcompanantes} onChange={evento => setCantidadAcompanantes(Math.max(0, Math.min(100, Math.trunc(evento.target.valueAsNumber || 0))))} className="mov-feedback h-12 w-full rounded-2xl border border-borde bg-liquen px-3" /></label>
        </>}
        <label className="flex items-start gap-3"><input type="checkbox" checked={aceptoCookies} onChange={evento => setAceptoCookies(evento.target.checked)} className="mt-1 h-5 w-5 shrink-0 accent-bosque-700" /><span>{t('textoEncuesta.aceptoCookies')}</span></label>
      </fieldset>
      {error && <p role="alert" className="mov-feedback my-4 text-copihue">{t('app.general.errorCarga')}</p>}
      <Boton type="submit" disabled={enviando} className="mt-6 w-full">{t(enviando ? 'app.reporte.enviando' : 'textoEncuesta.aceptar')}</Boton>
    </form>
  </div></div></dialog>;
}
