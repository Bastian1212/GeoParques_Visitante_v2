import { useTranslation } from 'react-i18next';
import { Boton, PinHito } from '../ui/index.ts';
import { Radio } from '../ui/iconos.ts';
import { CONFIG_GEO } from '../../helpers/geo/config.ts';
import IconoSenal from './IconoSenal';
import RadarCercania, { ARBOLES_RADAR } from './RadarCercania';

/**
 * Bloque «Cerca de mí» de Inicio: una banda verde bosque con el radar sobre un mapa del jardín.
 * En pantallas anchas muestra además cómo se ve la lista de cercanos: cada fila se ilumina cuando la
 * onda alcanza su árbol. Todo el dibujo es decorativo (aria-hidden); el título, el texto y el
 * botón cuentan la función.
 *
 * @param nombres Nombres comunes de especies del jardín para la lista de ejemplo; con menos de
 *   tres, la lista no se muestra.
 */
export default function BloqueCercania({ nombres, onActivar }: { nombres: string[]; onActivar: () => void }) {
  const { t } = useTranslation();
  const filas = nombres.length >= ARBOLES_RADAR.length
    ? ARBOLES_RADAR.map((arbol, indice) => ({ ...arbol, nombre: nombres[indice] }))
    : [];

  return (
    <section aria-labelledby="cerca-inicio" className="relative isolate overflow-hidden rounded-3xl bg-bosque-900 text-white lg:grid lg:min-h-[380px] lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
      <div aria-hidden="true" className="relative h-56 overflow-hidden sm:h-64 lg:order-2 lg:h-auto">
        <MapaJardin />
        {/* Desde 1280 px (xl) cabe la lista de ejemplo a la derecha: el radar se corre a la izquierda
            para que la lista no tape ningún árbol. */}
        <RadarCercania tono="oscuro" className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 scale-[0.85] sm:scale-100 lg:scale-110 xl:left-[38%]" />
        {filas.length > 0 && (
          <div className="absolute bottom-6 right-6 hidden w-[232px] rounded-2xl bg-white p-4 text-tinta shadow-flotante xl:block">
            <p className="font-display text-lg font-bold leading-tight text-bosque-900">{t('app.cerca.especies', { count: filas.length })}</p>
            <ul className="mt-2">
              {filas.map(({ nombre, metros, retraso }) => (
                <li key={nombre} className="mov-radar-fila -mx-2 flex items-center gap-2.5 rounded-xl px-2 py-1.5 text-sm" style={{ animationDelay: retraso }}>
                  <PinHito tipo="arbol" ancho={16} />
                  <span className="min-w-0 flex-1 truncate font-bold">{nombre}</span>
                  <span className="font-bold tabular-nums text-bosque-900">{t('app.cerca.metros', { metros })}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      <div className="p-6 sm:p-8 lg:order-1 lg:flex lg:flex-col lg:justify-center lg:p-12">
        <IconoSenal tamano={26} className="mb-4 text-[#7FD49A]" />
        <h2 id="cerca-inicio" className="max-w-md font-display text-4xl lg:max-w-xl font-bold leading-[1.02] font-stretch-75% sm:text-5xl lg:text-[56px]">{t('app.inicio.cercaTitulo')}</h2>
        <p className="mb-6 mt-3 max-w-md leading-relaxed text-white/80 lg:text-lg">{t('app.inicio.cercaTexto', { radio: CONFIG_GEO.radioEntradaM })}</p>
        <Boton icono={Radio} variante="secundario" onClick={onActivar} className="mov-enlace h-auto min-h-12 self-start bg-white! py-3 text-left text-bosque-900! hover:bg-musgo! focus-visible:ring-white focus-visible:ring-offset-bosque-900">{t('app.inicio.cercaBoton')}</Boton>
      </div>
    </section>
  );
}

// Mapa esquemático del jardín (pradera, bosques, senderos y río) en tonos del verde del bloque.
// Se recorta centrado (slice), así que el radar siempre cae sobre la pradera.
function MapaJardin() {
  return (
    <svg viewBox="0 0 600 380" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full">
      <path d="M470 0C500 90 540 150 600 190V0Z" fill="#1F6FA8" fillOpacity="0.28" />
      <path d="M120 70C230 20 410 30 490 120C560 200 540 300 450 350C360 400 200 390 130 330C60 270 30 130 120 70Z" fill="#245C42" fillOpacity="0.7" />
      <ellipse cx="190" cy="140" rx="70" ry="48" fill="#3C7D5C" fillOpacity="0.45" />
      <ellipse cx="420" cy="270" rx="64" ry="70" fill="#3C7D5C" fillOpacity="0.45" />
      <path d="M150 380C210 300 250 230 290 180C330 130 390 100 470 90" fill="none" stroke="#fff" strokeOpacity="0.1" strokeWidth="10" strokeLinecap="round" />
      <path d="M60 200C200 205 320 225 470 300" fill="none" stroke="#fff" strokeOpacity="0.08" strokeWidth="8" strokeLinecap="round" />
    </svg>
  );
}
