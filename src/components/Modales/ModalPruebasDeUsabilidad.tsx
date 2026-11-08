import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import type traducciones from '../../translations/es/globa.json';
import { Boton } from '../ui';
const ENLACE = 'https://docs.google.com/forms/d/e/1FAIpQLSfDzqB6noFrHrkphnUDnOywpeN7nnYrYE5wFwQbrAvd4t4edg/viewform?usp=sf_link';
export default function ModalPruebasDeUsabilidad() {
  const { t } = useTranslation();
  const texto = t('modalPruebas', { returnObjects: true }) as typeof traducciones.modalPruebas;
  const [apoyo, setApoyo] = useState(false);
  const [estado, setEstado] = useState('');
  const dialogo = useRef<HTMLDialogElement>(null);
  async function copiar() { try { await navigator.clipboard.writeText(ENLACE); setEstado(texto.toast); } catch { setEstado(t('app.general.errorCarga')); } }
  return <dialog ref={dialogo} id="my_modal_5_usabilidad" className="mov-dialogo m-auto max-h-[90svh] w-[calc(100%-32px)] max-w-2xl overflow-y-auto rounded-3xl bg-white p-0 text-tinta backdrop:bg-black/50"><div className="bg-white text-tinta"><h2 className="mb-4 font-display text-3xl font-bold">{texto.titulo}</h2>{apoyo ? <div className="space-y-4"><p>{texto.textoApoyo}</p><a href={ENLACE} target="_blank" rel="noopener noreferrer" className="mov-enlace text-bosque-700 underline">{texto.textoLink}</a><p>{texto.textoGracias}</p><p>{texto.saludos}</p></div> : <div className="space-y-3">{texto.mensajes.map(mensaje => <p key={mensaje}>{mensaje}</p>)}</div>}{estado && <p role="status" className="mov-feedback mt-4">{estado}</p>}<div className="mt-6 flex flex-wrap justify-end gap-3">{!apoyo ? <Boton variante="secundario" onClick={() => setApoyo(true)}>{texto.botonApoyo}</Boton> : <Boton variante="secundario" onClick={copiar}>{texto.botonCopiar}</Boton>}<Boton onClick={() => dialogo.current?.close()}>{texto.botonCerrar}</Boton></div></div></dialog>;
}
