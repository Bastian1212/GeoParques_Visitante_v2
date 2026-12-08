import { useRef, useState, type FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import useConfiguracion from '../../hooks/configuracion/useConfiguracion';
import { Boton, HojaInferior } from '../ui';
const OPCIONES = [
  ['arbolPosicion', 'Árbol no está en la posición correcta'],
  ['errorFicha', 'Error en la información de la ficha del árbol'],
  ['imagenNoCarga', 'Imagen no carga en la ficha'],
  ['qrMalEstado', 'QR en mal estado'],
  ['otros', 'Otros'],
];
export default function ModalReporteVisitante() {
  const { t } = useTranslation();
  const { reporteProblemaActivate, setSeleccionReporte, seleccionReporte, descripcionReporteProblema, setDescripcionReporteProblema, setReporteProblemaActivate, postReporteProblema, enviandoReporte } = useConfiguracion();
  const [enviando, setEnviando] = useState(false);
  const bloqueo = useRef(false);
  const [error, setError] = useState('');
  const [enviado, setEnviado] = useState(false);
  function cerrar() {
    if (bloqueo.current || enviandoReporte) return;
    setSeleccionReporte([]);
    setDescripcionReporteProblema('');
    setReporteProblemaActivate(false);
    setError('');
  }
  async function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    if (bloqueo.current || enviandoReporte) return;
    setEnviado(false);
    if (!seleccionReporte.length) { setError(t('textoReporte.mensajesAviso.msgWarningSelect')); return; }
    if (seleccionReporte.includes('Otros') && !descripcionReporteProblema.trim()) { setError(t('textoReporte.mensajesAviso.msgWarningDescription')); return; }
    bloqueo.current = true;
    setEnviando(true);
    setError('');
    try {
      const resultado = await postReporteProblema();
      if (resultado !== true) throw new Error('report-failed');
      setEnviado(true);
    } catch { setError(t('app.reporte.error')); }
    finally { bloqueo.current = false; setEnviando(false); }
  }
  return <>
    {enviado && <p role="status" className="mov-feedback fixed inset-x-5 top-[calc(20px+env(safe-area-inset-top))] z-1300 rounded-2xl bg-bosque-900 p-4 text-center text-white shadow-flotante" onClick={() => setEnviado(false)}>{t('app.reporte.enviado')}</p>}
    <HojaInferior abierta={reporteProblemaActivate} onCerrar={cerrar} titulo={t('textoReporte.titulos.tituloH3')} etiquetaCerrar={t('textoReporte.botton.cancelar')} className="z-1250 md:inset-x-auto md:left-1/2 md:w-full md:max-w-xl md:-translate-x-1/2">
      <p className="mb-5 text-tinta-suave">{t('textoReporte.titulos.tituloH4')}</p>
      <form onSubmit={enviar}>
        <fieldset disabled={enviando || enviandoReporte} className="space-y-4">{OPCIONES.map(([clave, valor]) => <label key={clave} className="flex cursor-pointer items-start gap-3"><input type="checkbox" value={valor} checked={seleccionReporte.includes(valor)} onChange={evento => setSeleccionReporte((actual: string[]) => evento.target.checked ? [...actual, valor] : actual.filter(item => item !== valor))} className="mt-0.5 h-5 w-5 shrink-0 accent-bosque-700" /><span>{t(`textoReporte.tipoReporte.${clave}`)}</span></label>)}
          <label className="block"><span className="mb-2 block font-bold">{t('textoReporte.descripcion')}</span><textarea value={descripcionReporteProblema} onChange={evento => setDescripcionReporteProblema(evento.target.value)} maxLength={2000} rows={4} className="mov-feedback w-full rounded-2xl border border-borde bg-liquen p-3 focus:outline-bosque-700" /></label>
        </fieldset>
        {error && <p role="alert" className="mov-feedback mt-4 rounded-2xl bg-copihue-suave p-3 text-copihue">{error}</p>}
        <div className="mt-5 flex gap-3"><Boton variante="secundario" disabled={enviando || enviandoReporte} onClick={cerrar}>{t('textoReporte.botton.cancelar')}</Boton><Boton type="submit" disabled={enviando || enviandoReporte} className="flex-1">{t(enviando ? 'app.reporte.enviando' : 'textoReporte.botton.enviar')}</Boton></div>
      </form>
    </HojaInferior>
  </>;
}
