import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

// Categorías de la UICN de menor a mayor riesgo. «No evaluada» y «Datos insuficientes» quedan fuera de la escala.
const ESCALA = ['LC', 'NT', 'VU', 'EN', 'CR', 'EW', 'EX'] as const;
type Nivel = typeof ESCALA[number];
const COLOR: Record<Nivel, string> = {
  LC: 'bg-bosque-700 text-white', NT: 'bg-bosque-700 text-white',
  VU: 'bg-ambar text-bosque-900', EN: 'bg-ambar text-bosque-900',
  CR: 'bg-copihue text-white', EW: 'bg-copihue text-white', EX: 'bg-tinta text-white',
};

/**
 * Estado de conservación dentro de su escala. Al tocar una sigla, un globo que la apunta dice qué
 * significa; el nombre grande y el color siguen siendo siempre los de esta especie.
 * Va dentro de un <dl>. Con `key` por ficha, otra especie empieza con el globo cerrado.
 */
export default function EstadoConservacion({ sigla, descripcion }: { sigla: string; descripcion?: string }) {
  const { t } = useTranslation();
  const [abierto, setAbierto] = useState<Nivel | null>(null);
  const globo = useRef<HTMLDivElement>(null);
  const botonAbierto = useRef<HTMLButtonElement | null>(null);
  const enEscala = ESCALA.some((nivel) => nivel === sigla);
  const nombre = (codigo: string) => t(`app.conservacion.${codigo}`, { defaultValue: descripcion || codigo });
  const significado = (codigo: string) => t(`app.conservacionAyuda.${codigo}`, { defaultValue: '' });

  useEffect(() => {
    if (!abierto) return undefined;
    // El margen inferior del globo deja libre el botón fijo de la ficha.
    globo.current?.scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    // En captura: Escape cierra solo el globo y no la ficha completa. Si encima hay otra hoja (el
    // reporte), el foco está en ella y la tecla es suya.
    function alTeclear(evento: KeyboardEvent) {
      if (evento.key !== 'Escape' || !globo.current?.closest('[role="dialog"]')?.contains(evento.target as Node)) return;
      evento.stopPropagation();
      setAbierto(null);
      botonAbierto.current?.focus();
    }
    window.addEventListener('keydown', alTeclear, true);
    return () => window.removeEventListener('keydown', alTeclear, true);
  }, [abierto]);

  return (
    <div className="border-t border-borde py-5">
      <dt className="text-tinta-suave">{t('app.ficha.conservacion')}</dt>
      <dd className="mt-1 font-display text-[28px] font-bold leading-none font-stretch-75%">{nombre(sigla)}</dd>
      {!enEscala && significado(sigla) && <dd className="mt-3 text-pretty leading-relaxed">{significado(sigla)}</dd>}
      {enEscala && (
        <>
          <dd className="mt-2 text-tinta-suave">{t('app.ficha.conservacionPista')}</dd>
          <dd className="mt-4">
            <div role="group" aria-label={t('app.ficha.conservacionEscala')} className="flex h-12 items-center justify-between text-sm font-bold">
              {ESCALA.map((nivel) => {
                const propia = nivel === sigla;
                const elegida = nivel === abierto;
                return (
                  <button
                    key={nivel} type="button" aria-label={`${nivel}, ${nombre(nivel)}`} aria-expanded={elegida}
                    onClick={(evento) => { botonAbierto.current = evento.currentTarget; setAbierto(elegida ? null : nivel); }}
                    // El ::after amplía el área táctil sin agrandar el círculo.
                    className={'mov-control relative grid place-items-center rounded-full after:absolute after:-inset-x-0.5 after:-inset-y-2 after:content-[""] '
                      + 'focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bosque-700 '
                      + (propia ? `h-12 w-12 text-base ${COLOR[nivel]}` : `h-9 w-9 border ${elegida ? 'border-bosque-900 bg-bosque-900 text-white' : 'border-borde text-tinta-suave hover:border-tinta-suave hover:text-tinta'}`)}
                  >
                    {nivel}
                    {/* La punta del globo va en el botón: así siempre apunta a la sigla tocada. */}
                    {elegida && <span aria-hidden="true" className={`absolute left-1/2 h-3 w-5 -translate-x-1/2 bg-bosque-900 [clip-path:polygon(50%_0,100%_100%,0_100%)] ${propia ? 'top-[calc(100%+5px)]' : 'top-[calc(100%+12px)]'}`} />}
                  </button>
                );
              })}
            </div>
          </dd>
          <dd role="status">
            {abierto && (
              <div ref={globo} key={abierto} className="mt-4 scroll-mb-28 rounded-2xl bg-bosque-900 p-4 leading-relaxed text-white motion-safe:animate-velo-aparecer">
                <strong className="block text-lg leading-snug">{nombre(abierto)}</strong>
                <span className="mt-1 block text-pretty">{significado(abierto)}</span>
              </div>
            )}
          </dd>
        </>
      )}
    </div>
  );
}
