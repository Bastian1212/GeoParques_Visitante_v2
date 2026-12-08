import { useRef } from 'react';
import { useTranslation } from 'react-i18next';
import type traducciones from '../../translations/es/globa.json';
import { Boton } from '../ui';
export default function ModalAdvertenciaGeo() {
  const { t } = useTranslation();
  const texto = t('modalAdvertencia', { returnObjects: true }) as typeof traducciones.modalAdvertencia;
  const dialogo = useRef<HTMLDialogElement>(null);
  function cerrar(valor: string) { dialogo.current?.close(valor); }
  return <dialog ref={dialogo} id="my_modal_5_advertencia" className="mov-dialogo m-auto max-h-[calc(100svh-env(safe-area-inset-top)-env(safe-area-inset-bottom)-48px)] w-[calc(100%-32px)] max-w-2xl overflow-y-auto rounded-3xl bg-white p-0 text-tinta backdrop:bg-black/50"><div className="bg-white text-tinta"><h2 className="mb-4 font-display text-3xl font-bold">{texto.titulo}</h2><div className="space-y-3">{texto.mensajes.map(mensaje => <p key={mensaje}>{mensaje}</p>)}</div><div className="mt-6 flex justify-end gap-3"><Boton variante="secundario" onClick={() => cerrar('rejected')}>{texto.botones.cancelar}</Boton><Boton onClick={() => cerrar('accepted')}>{texto.botones.aceptar}</Boton></div></div></dialog>;
}
