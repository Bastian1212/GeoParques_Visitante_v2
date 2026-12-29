export interface SpeciesCard {
  _id: string;
  commonName?: string[];
  binomialName?: string;
  images?: string[];
  isNative?: boolean;
  taxonomy?: { kingdom?: string; division?: string; class?: string; order?: string; family?: string; genus?: string; species?: string };
  conservationStatus?: { acronym?: string; description?: string };
  origin?: string[]; sector?: string[]; classification?: string[]; annexes?: string[];
  isEndemic?: boolean; lifeForm?: string; description?: Partial<Record<'es' | 'en', string>>;
}
export interface SpeciesFilters { familia: string[]; genero: string[]; conservacion: string[]; origen: string[]; follaje: string[]; sector: string }
export type FilterOptions = Record<keyof SpeciesFilters, string[]>;
export const FILTROS_VACIOS = Object.freeze<SpeciesFilters>({ familia: [], genero: [], conservacion: [], origen: [], follaje: [], sector: '' });
export const listaTextos = (valor: unknown): string[] => Array.isArray(valor) ? valor.filter(item => typeof item === 'string' && item.trim()) : [];
export const nombreEspecie = (ficha: Partial<SpeciesCard> | null | undefined): string => listaTextos(ficha?.commonName)[0] || ficha?.binomialName || '';
// Códigos de forma de vida que guarda la base; un código desconocido no se muestra.
export const FORMAS_DE_VIDA = ['arbol-siempreverde', 'arbol-deciduo', 'arbusto', 'trepadora', 'epifita', 'helecho'] as const;
export type FormaDeVida = typeof FORMAS_DE_VIDA[number];
export const formaDeVida = (ficha: Partial<SpeciesCard> | null | undefined): FormaDeVida | null => FORMAS_DE_VIDA.find(forma => forma === ficha?.lifeForm) ?? null;
/** Descripción en el idioma pedido; si no existe, la otra disponible (con su idioma, para el atributo lang). */
export function descripcionEspecie(ficha: Partial<SpeciesCard> | null | undefined, idioma: string): { texto: string; idioma: 'es' | 'en' } | null {
  const textos: unknown = ficha?.description;
  if (!textos || typeof textos !== 'object' || Array.isArray(textos)) return null;
  const preferido = idioma.toLowerCase().startsWith('en') ? 'en' : 'es';
  for (const opcion of [preferido, preferido === 'en' ? 'es' : 'en'] as const) {
    const texto = (textos as Record<string, unknown>)[opcion];
    if (typeof texto === 'string' && texto.trim()) return { texto: texto.trim(), idioma: opcion };
  }
  return null;
}
const AMENAZAS = ['VU', 'EN', 'CR'] as const;
/** Estado de conservación solo si la especie está amenazada; los demás no se destacan en la tarjeta. */
export const amenazaEspecie = (ficha: Partial<SpeciesCard> | null | undefined): typeof AMENAZAS[number] | null => AMENAZAS.find(sigla => sigla === ficha?.conservationStatus?.acronym) ?? null;
export const idEspecieValido =(id: unknown): id is string => typeof id === 'string' && /^[a-f\d]{24}$/i.test(id);
const normalizar = (valor: unknown): string => String(valor ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase().trim();
// classification también contiene etiquetas de origen; solo estas describen el follaje.
export const follajeEspecie = (ficha: Partial<SpeciesCard> | null | undefined): string[] => listaTextos(ficha?.classification).filter(valor => /caducifoli|siempreverde|perennifoli|semicaduc|decidu|evergreen/i.test(valor));
const valores = (ficha: Partial<SpeciesCard> | null | undefined): FilterOptions => ({
  familia: listaTextos([ficha?.taxonomy?.family]),
  genero: listaTextos([ficha?.taxonomy?.genus]),
  conservacion: listaTextos([ficha?.conservationStatus?.acronym]),
  origen: listaTextos(ficha?.origin),
  follaje: follajeEspecie(ficha),
  sector: listaTextos(ficha?.sector),
});
export function opcionesFiltros(fichas: SpeciesCard[] = []): FilterOptions {
  const opciones: FilterOptions = { familia: [], genero: [], conservacion: [], origen: [], follaje: [], sector: [] };
  for (const ficha of fichas) for (const [campo, items] of Object.entries(valores(ficha))) opciones[campo as keyof FilterOptions].push(...items);
  return Object.fromEntries(Object.entries(opciones).map(([campo, items]) => [campo, [...new Set<string>(items)].sort((a, b) => a.localeCompare(b))])) as FilterOptions;
}
export function contarFiltros(filtros: SpeciesFilters = FILTROS_VACIOS): number {
  return Object.values(filtros).reduce((total, seleccion) => total + (Array.isArray(seleccion) ? seleccion.length : Number(Boolean(seleccion))), 0);
}
export function filtrarEspecies<T extends Partial<SpeciesCard>>(fichas: Array<T | null> = [], { busqueda = '', origen = 'todas', filtros = FILTROS_VACIOS }: { busqueda?: string; origen?: string; filtros?: SpeciesFilters } = {}): T[] {
  const consulta = normalizar(busqueda);
  return fichas.filter((ficha): ficha is T => {
    if (!ficha || typeof ficha !== 'object') return false;
    if (origen === 'nativas' && ficha.isNative !== true) return false;
    if (origen === 'introducidas' && ficha.isNative !== false) return false;
    if (consulta && !normalizar([...listaTextos(ficha.commonName), ficha.binomialName].join(' ')).includes(consulta)) return false;
    const campos = valores(ficha);
    return Object.entries(filtros).every(([campo, seleccion]) => {
      const elegidos = Array.isArray(seleccion) ? seleccion : seleccion ? [seleccion] : [];
      return !elegidos.length || elegidos.some(valor => campos[campo as keyof FilterOptions]?.includes(valor));
    });
  });
}
export function enlaceSeguro(valor: unknown): { href: string; dominio: string } | null {
  if (typeof valor !== 'string') return null;
  try {
    const url = new URL(valor);
    return ['http:', 'https:'].includes(url.protocol) && !url.username && !url.password ? { href: url.href, dominio: url.hostname } : null;
  } catch { return null; }
}
