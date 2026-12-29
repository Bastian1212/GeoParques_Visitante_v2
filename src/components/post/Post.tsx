import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import clienteAxiosBackVisitante from '../../config/clienteAxiosBackVisitante';
import type { Article, ApiResponse } from '../../types';
import avatar from '../../assets/logo_blanco.png';
import Avantar from './Avantar';
import CoverImage from './CoverImage';
import PostBody from './PostBody';
import { imagenArticulo } from '../contenidoPaginaInicial/imagenArticulo';
export default function Post() {
  const { id } = useParams();
  const { t } = useTranslation();
  const [post, setPost] = useState<Article | null>(null);
  const [error, setError] = useState(false);
  useEffect(() => {
    setPost(null);
    setError(false);
    if (!id || !/^[a-f\d]{24}$/i.test(id)) { setError(true); return; }
    const controlador = new AbortController();
    clienteAxiosBackVisitante.get<ApiResponse<Article>>(`/info-vista-inicial/tarjeta-inicial-id/${id}`, { signal: controlador.signal }).then(({ data }) => {
      if (controlador.signal.aborted) return;
      // El servidor responde bien, pero sin artículo, cuando el id no existe.
      if (data.data) setPost(data.data); else setError(true);
    }).catch(() => { if (!controlador.signal.aborted) setError(true); });
    return () => controlador.abort();
  }, [id]);
  const imagen = post && imagenArticulo(post.tipoTarjeta, post.urlImagen);
  return <div className="min-h-screen bg-liquen px-5 pb-32 pt-10 text-tinta"><div className="mx-auto max-w-3xl">
    <Link to="/" className="mov-enlace text-bosque-700 underline">{t('app.nav.inicio')}</Link>
    {error && <p role="alert" className="mov-feedback mt-8 text-copihue">{t('app.general.errorCarga')}</p>}
    {!post && !error && <p role="status" className="mt-8">{t('app.general.cargando')}</p>}
    {post && <article className="mov-panel mt-8"><h1 className="mb-6 font-display text-5xl font-bold font-stretch-75%">{post.titulo}</h1>
      <Avantar name={post.autorTarjeta} picture={avatar} />
      {imagen && <figure className="my-6"><CoverImage title={post.titulo} src={imagen.src} />
        {imagen.credito && <figcaption className="mt-2 text-sm text-tinta-suave">{t('app.inicio.creditoFoto', { credito: imagen.credito })}</figcaption>}
      </figure>}
      <PostBody content={post.contenido} />
    </article>}
  </div></div>;
}
