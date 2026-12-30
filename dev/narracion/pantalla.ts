// Los relatos escriben los números en palabras para que la voz los lea bien («mil novecientos
// cincuenta y cinco»). En pantalla se leen mejor con cifras: aquí se cambian solo en el texto que
// recibe la app, así las grabaciones no cambian ni hay que pagarlas de nuevo.
//
// Es una lista cerrada a propósito: un número que no esté aquí se queda en palabras, que también es
// correcto. Las frases más largas se prueban primero.
import type { Idioma, Sendero } from './comun.ts';

const CIFRAS: Record<Idioma, Record<string, string>> = {
  es: {
    'mil novecientos cincuenta y cinco': '1955', 'mil novecientos sesenta': '1960', 'mil novecientos cuarenta': '1940',
    'año dos mil siete': 'año 2007', 'año dos mil': 'año 2000', 'dos mil siete': '2007', 'dos mil doce': '2012',
    'siglo dieciséis': 'siglo XVI', 'siglo diecinueve': 'siglo XIX',
    // Las décadas se escriben con palabras.
    'años setenta y ochenta': 'años setenta y ochenta', 'años ochenta y noventa': 'años ochenta y noventa',
    'años ochenta': 'años ochenta', 'años noventa': 'años noventa',
    'cuarenta mil': '40.000', 'tres mil seiscientos': '3.600', 'tres mil quinientos': '3.500', 'dos mil': '2.000', 'mil metros': '1.000 metros',
    'novecientos cincuenta': '950', 'novecientas cincuenta': '950', 'treinta y dos hectáreas': '32 hectáreas', 'veintidós de mayo': '22 de mayo', 'setenta especies': '70 especies', 'ochocientos': '800', 'cuatrocientos': '400', 'trescientos cincuenta': '350', 'doscientas': '200',
    'ciento diez': '110', 'cien años': '100 años', noventa: '90', ochenta: '80', sesenta: '60', cincuenta: '50',
    'cuarenta y cinco': '45', cuarenta: '40', treinta: '30', veinticinco: '25', veinte: '20',
    'ocho y quince': '8 y 15', 'ocho a diez': '8 a 10', 'diez hectáreas': '10 hectáreas', 'diez grados': '10 grados',
  },
  en: {
    'nineteen fifty-five': '1955', 'nineteen sixty': '1960', 'nineteen forty': '1940',
    'year two thousand': 'year 2000', 'two thousand seven': '2007', 'two thousand twelve': '2012',
    'nineteen seventies and eighties': '1970s and 1980s', 'nineteen eighties and nineties': '1980s and 1990s',
    'nineteen eighties': '1980s', 'nineteen nineties': '1990s',
    'forty thousand': '40,000', 'three thousand six hundred': '3,600', 'three thousand five hundred': '3,500', 'two thousand': '2,000', 'one thousand': '1,000',
    'nine hundred and fifty': '950', 'thirty-two hectares': '32 hectares', 'twenty-second of may': '22nd of May', 'seventy species': '70 species', 'eight hundred': '800', 'four hundred': '400', 'three hundred and fifty': '350', 'two hundred': '200',
    'one hundred and ten': '110', 'a hundred years': '100 years', ninety: '90', eighty: '80', sixty: '60', fifty: '50',
    'forty-five': '45', forty: '40', thirty: '30', 'twenty-five': '25', twenty: '20',
    'eight to fifteen': '8 to 15', 'eight to ten': '8 to 10', 'ten hectares': '10 hectares', 'ten degrees': '10 degrees',
  },
};

const patrones = Object.fromEntries(Object.entries(CIFRAS).map(([idioma, cifras]) => {
  const frases = Object.keys(cifras).sort((a, b) => b.length - a.length);
  return [idioma, new RegExp(`(?<![\\p{L}-])(?:${frases.join('|')})(?![\\p{L}-])`, 'giu')];
})) as Record<Idioma, RegExp>;

export const textoDePantalla = (texto: string, idioma: Idioma): string =>
  texto.replace(patrones[idioma], (frase) => {
    const cifra = CIFRAS[idioma][frase.toLowerCase()];
    // Conserva la mayúscula inicial de lo que sigue siendo palabra («Años noventa»).
    return frase[0] === frase[0].toLowerCase() ? cifra : cifra[0].toUpperCase() + cifra.slice(1);
  });

/** Los senderos tal como los recibe la app. Las grabaciones se siguen buscando con el texto original. */
export function paraPantalla(senderos: readonly Sendero[]): Sendero[] {
  const convertir = <T extends { story: Record<Idioma, string> }>(relato: T): T => (
    { ...relato, story: { es: textoDePantalla(relato.story.es, 'es'), en: textoDePantalla(relato.story.en, 'en') } });
  return senderos.map((s) => ({ ...s, stops: s.stops.map(convertir), interludes: s.interludes.map(convertir) }));
}
