import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import useConfiguracion from '../../hooks/configuracion/useConfiguracion';
import useContenidoInicio from './useContenidoInicio';
import { ChevronRight, Leaf } from '../ui/iconos.ts';

export default function TarjetaContenido({ tipo }: { tipo: 'A' | 'B' }) {
  const { t } = useTranslation();
  const { idioma } = useConfiguracion();
  const { contenido, cargando, error, reintentar } = useContenidoInicio(`/info-vista-inicial/tarjeta-inicial/${tipo}-`, idioma);
  if (cargando) return <p role="status" className="py-5 text-tinta-suave">{t('app.general.cargando')}</p>;
  if (error || !contenido) return <div role="alert" className="py-5"><p>{t('app.general.errorCarga')}</p><button type="button" onClick={reintentar} className="mov-enlace min-h-11 font-bold text-bosque-700 underline">{t('app.general.reintentar')}</button></div>;
  const idValido = /^[0-9a-f]{24}$/i.test(contenido._id || '');
  const imagen = typeof contenido.urlImagen === 'string' && /^https?:\/\//i.test(contenido.urlImagen) ? contenido.urlImagen : null;
  const cuerpo = (
    <>
      <span className="relative grid h-20 w-20 shrink-0 place-items-center overflow-hidden rounded-2xl bg-musgo text-bosque-700">
        <Leaf aria-hidden="true" size={28} />
        {imagen && <img src={imagen} alt="" loading="lazy" className="mov-foto absolute inset-0 h-full w-full object-cover" onError={(evento) => { evento.currentTarget.hidden = true; }} />}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block font-display text-2xl font-bold leading-tight font-stretch-75%">{contenido.titulo}</span>
        <span className="mt-1 line-clamp-2 text-sm leading-relaxed text-tinta-suave">{contenido.contenido}</span>
        {contenido.botonLeerMas && <span className="mt-1 block text-sm font-bold text-bosque-700">{contenido.botonLeerMas}</span>}
      </span>
      <ChevronRight aria-hidden="true" size={20} className="shrink-0 text-bosque-700" />
    </>
  );
  return idValido ? (
    <Link to={`/geo-blog/${contenido._id}`} data-escalon className="mov-tarjeta flex items-center gap-4 rounded-2xl py-5 focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-bosque-700">{cuerpo}</Link>
  ) : <article data-escalon className="flex items-center gap-4 py-5">{cuerpo}</article>;
}
