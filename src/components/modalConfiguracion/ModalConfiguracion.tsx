import { useRef } from 'react';
import Cookies from 'js-cookie';
import useConfiguracion from '../../hooks/configuracion/useConfiguracion';
import { useTranslation } from 'react-i18next';
import { Boton } from '../ui';
export default function ModalConfiguracion() {
  const { t } = useTranslation();
  const { idioma, setIdioma, selectIdiomaI18neEncuesta } = useConfiguracion();
  const dialogo = useRef<HTMLDialogElement>(null);
  function restaurar() {
    for (const nombre of ['idioma', 'userId', 'encuestaInicialActivate', 'desactivarEncuestaTemporal']) Cookies.remove(nombre);
    window.location.assign('/');
  }
  return <dialog ref={dialogo} id="my_modal_3_config" className="mov-dialogo m-auto max-h-[90svh] w-[calc(100%-32px)] max-w-2xl overflow-y-auto rounded-3xl bg-white p-0 text-tinta backdrop:bg-black/50"><div className="bg-white text-tinta"><h1 className="mb-5 font-display text-3xl font-bold">{t('textoConfiguracion.titulo')}</h1><label className="block"><span>{t('textoConfiguracion.idioma')}</span><select value={idioma} onChange={evento => setIdioma(evento.target.value)} className="mov-feedback my-4 h-12 w-full rounded-2xl border border-borde bg-liquen px-3"><option value="es">{t('textoConfiguracion.espanol')}</option><option value="en">{t('textoConfiguracion.ingles')}</option></select></label><Boton variante="secundario" onClick={restaurar}>{t('textoConfiguracion.boton.restaurarDatos')}</Boton><div className="mt-6 flex justify-end gap-3"><Boton variante="secundario" onClick={() => dialogo.current?.close()}>{t('textoConfiguracion.boton.cancelar')}</Boton><Boton onClick={() => { selectIdiomaI18neEncuesta(idioma); dialogo.current?.close(); }}>{t('textoConfiguracion.boton.aplicar')}</Boton></div></div></dialog>;
}
