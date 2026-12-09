import type { TFunction } from 'i18next';
import type { RutaNarrada } from '../../helpers/rutas/ruta.ts';

/** «0 m», «430 m» o «1,2 km» (redondeado a 10 m), con el separador decimal del idioma. */
export function distanciaTexto(t: TFunction, metros: number, idioma: string): string {
  if (metros < 995) return t('app.rutas.metros', { metros: Math.round(metros / 10) * 10 });
  return t('app.rutas.kilometros', { km: new Intl.NumberFormat(idioma, { maximumFractionDigits: 1 }).format(metros / 1000) });
}

/** Largo de una ruta: como `distanciaTexto`, pero nunca «0 m». */
export const largoRuta = (t: TFunction, metros: number, idioma: string) => distanciaTexto(t, Math.max(10, metros), idioma);

/** Datos breves de una ruta en orden de lectura: largo, duración, paradas y dificultad. */
export function datosRuta(t: TFunction, ruta: RutaNarrada, idioma: string, conDificultad = true): string[] {
  return [
    largoRuta(t, ruta.largoM, idioma),
    ruta.duracionMin ? t('app.rutas.minutos', { count: ruta.duracionMin }) : '',
    t('app.rutas.paradas', { count: ruta.paradas.length }),
    conDificultad && ruta.dificultad ? t(`app.rutas.dificultad.${ruta.dificultad}`) : '',
  ].filter(Boolean);
}
