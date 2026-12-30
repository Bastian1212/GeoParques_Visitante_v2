import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Boton } from '../ui/index.ts';
import { Headphones } from '../ui/iconos.ts';
import foto from '../../assets/articulo-jardin.webp';

/**
 * Primer lugar de «Conoce más»: la historia del jardín, para escuchar o leer. Reemplaza al artículo A
 * del administrador, que sigue abriendo en /geo-blog/:id.
 */
export default function TarjetaA() {
  const { t } = useTranslation();
  return (
    <Link to="/historia" className="sd-articulo sd-articulo-a sd-articulo-historia">
      <div className="sd-claro"><img src={foto} alt="" loading="lazy" decoding="async" /></div>
      <div className="sd-texto">
        <h3>{t('app.historia.titulo')}</h3>
        <p>{t('app.historia.inicioTexto')}</p>
        <Boton as="span" icono={Headphones} className="mt-5">{t('app.historia.inicioBoton')}</Boton>
      </div>
    </Link>
  );
}
