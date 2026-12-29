import { useTranslation } from 'react-i18next';
import { Boton } from '../ui/index.ts';
import { Radio } from '../ui/iconos.ts';
import { CONFIG_GEO } from '../../helpers/geo/config.ts';
import Traza from './sendero/Traza';
import type { EspecieInicio } from './EspeciesInicio';

// Dónde va cada árbol dentro del círculo, en el orden en que los alcanza el caminante (en %).
const LUGARES = [{ left: '73%', top: '62%' }, { left: '48%', top: '77%' }, { left: '25%', top: '36.5%' }, { left: '47%', top: '24%' }];

/**
 * «Cerca de mí» en Inicio: el sendero se vuelve el círculo de los 50 metros y, al rodearlo, van
 * apareciendo los árboles de adentro. El dibujo es decorativo: el texto ya explica la función.
 */
export default function BloqueCercania({ especies, onFotoRota, onActivar }: { especies: EspecieInicio[]; onFotoRota: (foto: string) => void; onActivar: () => void }) {
  const { t } = useTranslation();
  return (
    <section aria-labelledby="cerca-inicio" className="sd-cerca">
      <Traza />
      <div aria-hidden="true" className="sd-radio">
        <div className="sd-disco"><Traza /></div>
        {especies.slice(0, LUGARES.length).map(({ id, nombre, foto }, i) => (
          <div key={id} className="sd-vecino" style={LUGARES[i]}>
            <img src={foto} alt="" loading="lazy" decoding="async" onError={() => onFotoRota(foto)} />
            <span className="line-clamp-2">{nombre}</span>
          </div>
        ))}
        <span className="sd-metros">{t('app.cerca.metros', { metros: CONFIG_GEO.radioEntradaM })}</span>
      </div>
      <div className="sd-texto">
        <h2 id="cerca-inicio" className="sd-titulo">{t('app.inicio.cercaTitulo')}</h2>
        <p className="sd-bajada">{t('app.inicio.cercaTexto', { radio: CONFIG_GEO.radioEntradaM })}</p>
        <Boton icono={Radio} tamano="lg" onClick={onActivar} className="sd-boton-oscuro whitespace-nowrap">{t('app.inicio.cercaBoton')}</Boton>
      </div>
    </section>
  );
}
