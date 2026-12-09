import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import type { RutaNarrada } from '../../helpers/rutas/ruta.ts';
import TrazoRuta from './TrazoRuta';
import DatosRuta from './DatosRuta';
import { datosRuta } from './formato.ts';

/**
 * Una ruta en la lista: una foto de sus paradas con el nombre y los datos debajo, sin tarjeta.
 * Sin fotos (o si la foto falla), la forma del sendero ocupa su lugar.
 */
export default function TarjetaRuta({ ruta }: { ruta: RutaNarrada }) {
  const { t, i18n } = useTranslation();
  const [fotoRota, setFotoRota] = useState(false);
  const foto = fotoRota ? '' : ruta.paradas.find(({ imagenes }) => imagenes.length > 0)?.imagenes[0] ?? '';

  return (
    <Link to={`/rutas/${ruta.id}`} className="group block rounded-2xl focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-bosque-700">
      <span className="relative block h-[150px] overflow-hidden rounded-2xl bg-musgo sm:h-[180px]">
        {foto
          ? <img src={foto} alt="" loading="lazy" decoding="async" onError={() => setFotoRota(true)} className="mov-foto absolute inset-0 h-full w-full object-cover" />
          : <TrazoRuta ruta={ruta} fino className="absolute inset-0 m-auto h-[80%] w-[80%]" />}
      </span>
      <span className="mt-2.5 block text-[15.5px] font-bold leading-snug text-tinta decoration-1 underline-offset-2 group-hover:underline">{ruta.nombre}</span>
      <DatosRuta datos={datosRuta(t, ruta, i18n.language, false)} className="mt-0.5 text-[13px] text-[#5B6A61]" />
    </Link>
  );
}
