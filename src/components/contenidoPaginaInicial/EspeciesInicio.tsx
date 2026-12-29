import type { CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Boton } from '../ui/index.ts';
import Traza from './sendero/Traza';

export interface EspecieInicio { id: string; nombre: string; cientifico: string; foto: string }

// Tono profundo de cada árbol, tomado de su hoja, flor o corteza. Con el texto blanco da más de 7:1.
const TONOS: Record<string, string> = {
  'nothofagus obliqua': '#6a1d33',
  'nothofagus dombeyi': '#2a4220',
  'drimys winteri': '#474010',
  'eucryphia cordifolia': '#17463f',
  'luma apiculata': '#6b371b',
  'araucaria araucana': '#363f3d',
  'fitzroya cupressoides': '#2c4360',
  'embothrium coccineum': '#7c1315',
};
/** Para las demás especies, en un orden que nunca deja dos parecidos seguidos. */
const OTROS_TONOS = ['#4a2745', '#1d4a30', '#5c2f14', '#213c5a', '#5b1a26', '#3d4313', '#14474a', '#403256'];
const tonoDe = ({ cientifico }: EspecieInicio, i: number) => TONOS[cientifico.trim().toLowerCase().split(/\s+/).slice(0, 2).join(' ')] ?? OTROS_TONOS[i % OTROS_TONOS.length];

/**
 * Especies del jardín en Inicio: los nombres en grande y una sola foto fija que cambia con el que se
 * está mirando (al bajar, con el mouse o con el teclado). El sendero pasa por debajo de cada nombre.
 */
export default function EspeciesInicio({ especies, onFotoRota }: { especies: EspecieInicio[]; onFotoRota: (foto: string) => void }) {
  const { t } = useTranslation();
  return (
    <section aria-labelledby="especies-inicio" className="sd-especies">
      <div aria-hidden="true" className="sd-suelos"><div className="sd-suelo">{especies.map((especie, i) => <i key={especie.id} style={{ background: tonoDe(especie, i) }} />)}</div></div>
      <Traza />
      <h2 id="especies-inicio" className="sd-titulo">{t('app.inicio.especiesTitulo')}</h2>
      <div aria-hidden="true" className="sd-foto-viva">
        {/* Las cinco primeras cargan de inmediato para descartar pronto las rotas. */}
        {especies.map(({ id, foto }, i) => <div key={id} className="sd-lamina"><img src={foto} alt="" loading={i < 5 ? 'eager' : 'lazy'} fetchPriority="low" decoding="async" onError={() => onFotoRota(foto)} /></div>)}
      </div>
      <ul className="sd-nombres">
        {especies.map(({ id, nombre, cientifico }) => (
          <li key={id}>
            <Link to={`/mapa/ficha-arbol/${id}`} className="sd-nombre" style={{ '--letras': Math.max(8, ...nombre.split(/\s+/).map((palabra) => palabra.length), nombre.length * 0.7) } as CSSProperties}>
              <h3 data-nombre={nombre}><span>{nombre}</span></h3>
              {cientifico && <p lang="la">{cientifico}</p>}
            </Link>
          </li>
        ))}
      </ul>
      <Boton as={Link} to="/especies" variante="secundario" tamano="lg" className="sd-accion bg-white! text-bosque-900! focus-visible:ring-white! focus-visible:ring-offset-bosque-900!">{t('app.inicio.verTodas')}</Boton>
    </section>
  );
}
