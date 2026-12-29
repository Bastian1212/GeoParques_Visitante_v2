import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import useConfiguracion from '../../hooks/configuracion/useConfiguracion';
import useContenidoInicio from './useContenidoInicio';
import { imagenArticulo } from './imagenArticulo';
import { Leaf } from '../ui/iconos.ts';

/** Artículo destacado de Inicio: la foto llega al borde de la pantalla y se abre al pasar el sendero. */
export default function TarjetaContenido({ tipo }: { tipo: 'A' | 'B' }) {
  const { t } = useTranslation();
  const { idioma } = useConfiguracion();
  const { contenido, cargando, error, reintentar } = useContenidoInicio(`/info-vista-inicial/tarjeta-inicial/${tipo}-`, idioma);
  if (cargando) return <p role="status" className="sd-aviso text-tinta-suave">{t('app.general.cargando')}</p>;
  if (error || !contenido) return <div role="alert" className="sd-aviso"><p>{t('app.general.errorCarga')}</p><button type="button" onClick={reintentar} className="mov-enlace min-h-11 font-bold text-bosque-700 underline">{t('app.general.reintentar')}</button></div>;
  const idValido = /^[0-9a-f]{24}$/i.test(contenido._id || '');
  const imagen = imagenArticulo(tipo, contenido.urlImagen);
  const clases = `sd-articulo sd-articulo-${tipo.toLowerCase()}`;
  const cuerpo = (
    <>
      <div className="sd-claro">
        <Leaf aria-hidden="true" size={40} />
        {imagen && <img src={imagen.src} alt="" loading="lazy" decoding="async" onError={(evento) => { evento.currentTarget.hidden = true; }} />}
      </div>
      <div className="sd-texto"><h3>{contenido.titulo}</h3><p>{contenido.contenido}</p></div>
    </>
  );
  return idValido ? <Link to={`/geo-blog/${contenido._id}`} className={clases}>{cuerpo}</Link> : <article className={clases}>{cuerpo}</article>;
}
