import { distanciaMetros, esCoordenadaValida, posicionDeArbol } from '../../helpers/geo/distancia.ts';

import type { Position, GPSPosition, Tree, TreeCard, InformationalCard } from '../../types.ts';

export type PosicionMapa = Position & Partial<GPSPosition>;
export type ArbolMapa = Tree;
export type FichaMapa = TreeCard;
export type HitoMapa = InformationalCard;
export interface DestinoMapa { arbol: ArbolMapa; punto: PosicionMapa; distancia: number; distanciaInicial: number; total: number; fichaId: string }
export type TipoHitoMapa = 'arbol' | 'info' | 'totem' | 'mirador';
export type TipoFichaMapa = 'TreeCard' | 'InfoCard' | 'TotemCard' | 'ViewpointCard';
export interface MarcadorMapa { tipo: TipoHitoMapa; info: HitoMapa; tipoFicha: TipoFichaMapa }
export type FiltrosMapa = Record<TipoHitoMapa, boolean>;

export function validarFichaId(valor: unknown): string {
  return typeof valor === 'string' && /^[0-9a-f]{24}$/i.test(valor) ? valor.toLowerCase() : '';
}

export function nombreFicha(ficha: FichaMapa | undefined): string {
  return ficha?.commonName?.[0] || ficha?.binomialName || '';
}

export function normalizarBusqueda(texto: unknown): string {
  return String(texto ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase().trim();
}

export function buscarFichas(fichas: FichaMapa[], consulta: string): FichaMapa[] {
  const busqueda = normalizarBusqueda(consulta);
  return fichas.filter((ficha) => normalizarBusqueda([
    ...(Array.isArray(ficha.commonName) ? ficha.commonName : []), ficha.binomialName,
  ].join(' ')).includes(busqueda));
}

// Solo el árbol elegido por el visitante puede convertirse en destino, sin reemplazos automáticos.
export function crearDestino(posicion: PosicionMapa | null, arboles: ArbolMapa[], fichaId: string, arbolId: string): DestinoMapa | null {
  if (!posicion || !esCoordenadaValida(posicion.lat, posicion.lng) || !fichaId || !arbolId) return null;
  const arbol = arboles.find((candidato) => candidato._id === arbolId && candidato.treeCard === fichaId);
  if (!arbol) return null;
  const punto = posicionDeArbol(arbol);
  if (!punto) return null;
  const distancia = distanciaMetros(posicion, punto);
  const total = arboles.filter((candidato) => candidato.treeCard === fichaId && posicionDeArbol(candidato)).length;
  return { arbol, punto, distancia, total, fichaId, distanciaInicial: distancia };
}

export function distanciaAlDestino(posicion: PosicionMapa | null, destino: DestinoMapa | null): number | null {
  return posicion && destino ? distanciaMetros(posicion, destino.punto) : null;
}
