import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Boton } from '../ui/index.ts';
import { ChevronRight, Headphones } from '../ui/iconos.ts';
import Revelar from '../movimiento/Revelar';
import useRutas from '../../hooks/rutas/useRutas';
import DatosRuta from './DatosRuta';
import FotoSendero from './FotoSendero';
import { datosRuta } from './formato.ts';

/**
 * Invitación a las rutas narradas en Inicio: el jardín con un sendero real dibujado encima y las
 * rutas para entrar directo. Con mouse o teclado, el dibujo muestra la ruta que se está mirando.
 * Si no hay rutas válidas no se muestra.
 */
export default function BloqueRutasInicio() {
  const { t, i18n } = useTranslation();
  const { rutas } = useRutas();
  const [miradaId, setMiradaId] = useState('');
  const visibles = rutas.slice(0, 3);
  if (visibles.length === 0) return null;
  const mirada = visibles.find(({ id }) => id === miradaId) ?? visibles[0];

  return (
    <Revelar as="section" aria-labelledby="rutas-inicio" className="lg:grid lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:gap-14">
      <FotoSendero ruta={mirada} indice={0} className="aspect-4/3 sm:aspect-video lg:aspect-auto lg:min-h-[500px]" />

      <div className="mt-7 lg:mt-0 lg:self-center">
        <h2 id="rutas-inicio" className="max-w-lg text-balance font-display text-4xl font-bold leading-[1.02] text-bosque-900 font-stretch-75% sm:text-5xl lg:text-[42px] xl:text-5xl">{t('app.rutas.inicio.titulo')}</h2>
        <p className="mt-3 max-w-md leading-relaxed text-tinta-suave">{t('app.rutas.inicio.texto')}</p>
        <ul className="mt-5 divide-y divide-borde border-y border-borde">
          {visibles.map((ruta) => (
            <li key={ruta.id} data-escalon>
              <Link
                to={`/rutas/${ruta.id}`}
                onPointerEnter={({ pointerType }) => { if (pointerType === 'mouse') setMiradaId(ruta.id); }}
                onFocus={() => setMiradaId(ruta.id)}
                className="mov-enlace group flex items-center gap-4 rounded-lg py-4 focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bosque-700"
              >
                <span className="min-w-0 flex-1">
                  <span className="block font-display text-[22px] font-bold leading-[1.15] text-tinta decoration-2 underline-offset-4 font-stretch-75% group-hover:underline">{ruta.nombre}</span>
                  <DatosRuta datos={datosRuta(t, ruta, i18n.language, false)} className="mt-1 text-sm text-tinta-suave" />
                </span>
                <ChevronRight aria-hidden="true" size={20} className="shrink-0 text-bosque-700" />
              </Link>
            </li>
          ))}
        </ul>
        <Boton as={Link} to="/rutas" icono={Headphones} className="mt-6 w-full sm:w-auto">{t('app.rutas.inicio.boton')}</Boton>
      </div>
    </Revelar>
  );
}
