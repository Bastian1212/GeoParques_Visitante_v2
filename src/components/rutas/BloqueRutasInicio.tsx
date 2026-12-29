import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Boton } from '../ui/index.ts';
import { Headphones } from '../ui/iconos.ts';
import type { RutaNarrada } from '../../helpers/rutas/ruta.ts';
import type { DibujoSendero } from '../contenidoPaginaInicial/sendero/formaRuta.ts';
import Traza from '../contenidoPaginaInicial/sendero/Traza';
import bosque from '../../assets/ruta-bosque.jpg';
import DatosRuta from './DatosRuta';
import { datosRuta } from './formato.ts';

interface Props { rutas: RutaNarrada[]; elegida: RutaNarrada; dibujo: DibujoSendero; onElegir: (id: string) => void }

/**
 * Invitación a las rutas narradas en Inicio: el sendero de la página se convierte en el camino real de
 * la ruta elegida. Al tocar otra, la línea se transforma en ella.
 */
export default function BloqueRutasInicio({ rutas, elegida, dibujo, onElegir }: Props) {
  const { t, i18n } = useTranslation();
  return (
    <section aria-labelledby="rutas-inicio" className="sd-rutas">
      <Traza />
      <div aria-hidden="true" className="sd-claro"><img src={bosque} alt="" loading="lazy" decoding="async" /></div>
      <div className="sd-texto">
        <h2 id="rutas-inicio" className="sd-titulo text-bosque-900">{t('app.rutas.inicio.titulo')}</h2>
        <p className="sd-bajada">{t('app.rutas.inicio.texto')}</p>
      </div>
      <div aria-hidden="true" className="sd-mapa">
        {dibujo.paradas.map(({ id, izquierda, arriba }) => <i key={`${elegida.id}-${id}`} className="sd-parada" style={{ left: `${izquierda}%`, top: `${arriba}%` }} />)}
      </div>
      <div className="sd-elegir">
        <div role="group" aria-label={t('app.rutas.inicio.elegir')}>
          {rutas.map((ruta) => (
            <button key={ruta.id} type="button" aria-pressed={ruta.id === elegida.id} onClick={() => onElegir(ruta.id)} className="sd-ruta">
              <strong>{ruta.nombre}</strong>
              <DatosRuta datos={datosRuta(t, ruta, i18n.language, false)} />
            </button>
          ))}
        </div>
        <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2">
          <Boton as={Link} to={`/rutas/${elegida.id}`} icono={Headphones} tamano="lg">{t('app.rutas.inicio.verRuta')}</Boton>
          <Link to="/rutas" className="mov-enlace inline-flex min-h-11 items-center font-bold text-bosque-900 underline underline-offset-4 focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-bosque-900">{t('app.rutas.inicio.boton')}</Link>
        </div>
      </div>
    </section>
  );
}
