import { useRef, useState, type FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import useConfiguracion from '../hooks/configuracion/useConfiguracion';
import { Boton, ExternalLink } from '../components/ui';
export default function PaginaSugerencias() {
  const { t } = useTranslation();
  const { gustoExperienciaGeoParques, setGustoExperienciaGeoParques, gustoParque, setGustoParque, correoPersona, setCorreoPersona, opinion, setOpinoion, postSugerencia } = useConfiguracion();
  const bloqueo = useRef(false);
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState('');
  const [enviado, setEnviado] = useState(false);
  async function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    if (bloqueo.current) return;
    setEnviado(false);
    if (correoPersona.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correoPersona.trim())) { setError(t('app.sugerencias.correoInvalido')); return; }
    if (!correoPersona.trim() || gustoExperienciaGeoParques === null || gustoParque === null || !opinion.trim()) {
      setError(t('app.sugerencias.completar')); return;
    }
    bloqueo.current = true; setEnviando(true); setError('');
    try {
      if (await postSugerencia() !== true) throw new Error('suggestion-failed');
      setCorreoPersona(''); setGustoExperienciaGeoParques(null); setGustoParque(null); setOpinoion(''); setEnviado(true);
    } catch { setError(t('app.sugerencias.error')); }
    finally { bloqueo.current = false; setEnviando(false); }
  }
  return <section className="min-h-screen bg-liquen px-5 pb-32 pt-10 text-tinta"><div className="mov-panel mx-auto max-w-xl rounded-3xl bg-white p-6 shadow-suave">
    <h1 className="font-display text-4xl font-bold font-stretch-75%">{t('sugerencia.texto.textoH2')}</h1><p className="my-5 text-tinta-suave">{t('sugerencia.texto.textoP')}</p>
    <form onSubmit={enviar}>
      <fieldset disabled={enviando} className="space-y-6">
        <label className="block"><span className="mb-2 block font-bold">{t('sugerencia.textoInput.textoCorreo')}</span><input type="email" required maxLength={254} autoComplete="email" value={correoPersona} onChange={evento => setCorreoPersona(evento.target.value)} className="mov-feedback h-12 w-full rounded-2xl border border-borde bg-liquen px-4 focus:outline-bosque-700" /></label>
        {[{ clave: 'textoExperiencia', nombre: 'experiencia', valor: gustoExperienciaGeoParques, cambiar: setGustoExperienciaGeoParques }, { clave: 'textoParque', nombre: 'parque', valor: gustoParque, cambiar: setGustoParque }].map(grupo => <fieldset key={grupo.nombre}><legend className="mb-3 font-bold">{t(`sugerencia.textoInput.${grupo.clave}`)}</legend><div className="flex gap-6">{[true, false].map(valor => <label key={String(valor)} className="flex items-center gap-2"><input type="radio" required name={grupo.nombre} checked={grupo.valor === valor} onChange={() => grupo.cambiar(valor)} className="h-5 w-5 accent-bosque-700" />{t(valor ? 'sugerencia.check.checkSi' : 'sugerencia.check.checkNo')}</label>)}</div></fieldset>)}
        <label className="block"><span className="mb-2 block font-bold">{t('sugerencia.textoInput.textoComentarios')}</span><textarea required rows={5} maxLength={2000} value={opinion} onChange={evento => setOpinoion(evento.target.value)} className="mov-feedback w-full rounded-2xl border border-borde bg-liquen p-4 focus:outline-bosque-700" /></label>
      </fieldset>
      {error && <p role="alert" className="mov-feedback my-4 rounded-2xl bg-copihue-suave p-3 text-copihue">{error}</p>}
      {enviado && <p role="status" className="mov-feedback my-4 rounded-2xl bg-musgo p-3 text-bosque-900">{t('app.sugerencias.enviado')}</p>}
      <Boton type="submit" disabled={enviando} className="mt-5 w-full">{t(enviando ? 'app.reporte.enviando' : 'sugerencia.textoBoton.botonEnviar')}</Boton>
    </form>
    <a href="https://docs.google.com/forms/d/e/1FAIpQLSfDzqB6noFrHrkphnUDnOywpeN7nnYrYE5wFwQbrAvd4t4edg/viewform?usp=sf_link" target="_blank" rel="noopener noreferrer" className="mov-enlace mt-6 inline-flex items-center gap-2 text-bosque-700 underline">{t('sugerencia.textoBoton.botonAgendar')}<ExternalLink size={16} aria-hidden="true" /></a>
  </div></section>;
}
