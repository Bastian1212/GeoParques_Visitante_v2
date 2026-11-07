import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import clienteAxiosBackVisitante from '../config/clienteAxiosBackVisitante';
import { Boton } from './ui';
interface Portada { titulo?: string; contenido?: string }
export default function ContenidoIncial() {
  const { t } = useTranslation();
  const [portada, setPortada] = useState<Portada>({});
  const [error, setError] = useState(false);
  useEffect(() => {
    const controlador = new AbortController();
    clienteAxiosBackVisitante.get<{ data: Portada[] }>('/info-vista-inicial/portada-inicial', { signal: controlador.signal }).then(({ data }) => { if (!controlador.signal.aborted) setPortada(data.data[0] || {}); }).catch(() => { if (!controlador.signal.aborted) setError(true); });
    return () => controlador.abort();
  }, []);
  return <section className="bg-liquen px-5 py-20 text-center text-tinta"><div className="mx-auto max-w-2xl"><h1 className="font-display text-5xl font-bold">{portada.titulo}</h1><p className="my-6">{portada.contenido}</p>{error && <p role="alert">{t('app.general.errorCarga')}</p>}<div className="flex flex-wrap justify-center gap-3"><Boton as={Link} to="/mapa">{t('app.inicio.explorarMapa')}</Boton><Boton as={Link} to="/qr" variante="secundario">{t('app.inicio.escanearQr')}</Boton></div></div></section>;
}
