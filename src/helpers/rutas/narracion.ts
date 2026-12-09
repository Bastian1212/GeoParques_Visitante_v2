import type { Idioma } from './ruta.ts';

// Piezas puras de la narración con la voz del teléfono (Web Speech API).

// Chrome corta en silencio los textos largos (unos 15 s de voz) y en Android pausar equivale a
// cancelar: se lee frase por frase para seguir sin cortes y retomar desde la frase en curso.
const LARGO_MAXIMO = 220;

/** Divide un relato en frases de a lo más ~220 caracteres, sin partir palabras. */
export function dividirEnFrases(texto: string): string[] {
  const frases = texto.replace(/\s+/g, ' ').trim().match(/[^.!?¡¿…]+(?:[.!?…]+["»”)]*|$)|[¡¿][^.!?…]*[.!?…]*/g) ?? [];
  const resultado: string[] = [];
  for (const bruta of frases) {
    let frase = bruta.trim();
    while (frase.length > LARGO_MAXIMO) {
      // Corta en la última coma o espacio antes del límite.
      const corte = Math.max(frase.lastIndexOf(', ', LARGO_MAXIMO), frase.lastIndexOf(' ', LARGO_MAXIMO));
      const posicion = corte > 0 ? corte + 1 : LARGO_MAXIMO;
      resultado.push(frase.slice(0, posicion).trim());
      frase = frase.slice(posicion).trim();
    }
    if (frase) resultado.push(frase);
  }
  return resultado;
}

/** Etiqueta de idioma para la voz: español de Chile, como el jardín. */
export const LENGUA_VOZ: Record<Idioma, string> = { es: 'es-CL', en: 'en-US' };

const PREFERENCIAS: Record<Idioma, string[]> = {
  es: ['es-cl', 'es-419', 'es-us', 'es-mx', 'es-ar', 'es-es', 'es'],
  en: ['en-us', 'en-gb', 'en'],
};

/** La voz instalada que mejor calza con el idioma, o null si no hay ninguna de ese idioma. */
export function elegirVoz<T extends { lang: string }>(voces: readonly T[], idioma: Idioma): T | null {
  const normal = (lang: string) => lang.toLowerCase().replace('_', '-');
  for (const preferida of PREFERENCIAS[idioma]) {
    const voz = voces.find(({ lang }) => normal(lang) === preferida)
      ?? (preferida.length === 2 ? voces.find(({ lang }) => normal(lang).startsWith(`${preferida}-`)) : undefined);
    if (voz) return voz;
  }
  return null;
}
