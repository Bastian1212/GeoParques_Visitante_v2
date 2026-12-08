import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import clientAxios from '../../config/ClienteAxios';
import ContenidoHito, { type HitoCard, type TotemInfo } from '../especies/ContenidoHito';
import { idEspecieValido } from '../../helpers/especies/filtros';
interface Sendero extends HitoCard { difficulty?: string; distance?: { value?: number; unit?: string }; duration?: { value?: number; unit?: string } }
export default function PopupTotemCard({ info, onIr }: { info: TotemInfo; onIr?: () => void }) {
  const { t } = useTranslation();
  const [sendero, setSendero] = useState<Sendero | null>(null);
  const [error, setError] = useState(false);
  useEffect(() => {
    setSendero(null);
    setError(false);
    if (!idEspecieValido(info._idTrials)) return;
    const controlador = new AbortController();
    clientAxios(`/senderos/${info._idTrials}`, { signal: controlador.signal }).then(({ data }) => {
      if (!controlador.signal.aborted) setSendero(data.data);
    }).catch(() => { if (!controlador.signal.aborted) setError(true); });
    return () => controlador.abort();
  }, [info._idTrials]);
  return <ContenidoHito info={info} onIr={onIr} textoIr={t('app.irAHito.irTotem')}>
    {error && <p role="status" className="mt-5 text-copihue">{t('app.general.errorCarga')}</p>}
    {sendero && <section className="mt-6 border-t border-borde pt-5"><h3 className="font-display text-2xl font-bold">{t('app.hito.sendero')}</h3><h4 className="mt-3 font-bold">{sendero.name}</h4><dl className="mt-3 grid grid-cols-2 gap-3 text-sm">
      <div><dt className="text-tinta-suave">{t('app.hito.dificultad')}</dt><dd>{sendero.difficulty || '—'}</dd></div>
      <div><dt className="text-tinta-suave">{t('app.hito.distancia')}</dt><dd>{sendero.distance?.value} {sendero.distance?.unit}</dd></div>
      <div><dt className="text-tinta-suave">{t('app.hito.duracion')}</dt><dd>{sendero.duration?.value} {sendero.duration?.unit}</dd></div>
    </dl><h4 className="mt-5 font-bold">{t('app.hito.historia')}</h4><p className="mt-2 whitespace-pre-line text-tinta-suave">{sendero.description}</p></section>}
  </ContenidoHito>;
}
