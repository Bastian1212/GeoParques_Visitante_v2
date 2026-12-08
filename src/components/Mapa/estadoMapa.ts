import { distanciaMetros, esCoordenadaValida, posicionDeArbol } from '../../helpers/geo/distancia.ts';

import type { Position, GPSPosition, Tree, TreeCard, InformationalCard } from '../../types.ts';

export type PosicionMapa = Position & Partial<GPSPosition>;
export type ArbolMapa = Tree;
export type FichaMapa = TreeCard;
export type HitoMapa = InformationalCard;
export type TipoHitoMapa = 'arbol' | 'info' | 'totem' | 'mirador';
export type TipoFichaMapa = 'TreeCard' | 'InfoCard' | 'TotemCard' | 'ViewpointCard';
export interface MarcadorMapa { tipo: TipoHitoMapa; info: HitoMapa; tipoFicha: TipoFichaMapa }
/** Destino del modo guía: un árbol elegido o un hito al que se puede caminar. `clave` lo identifica
 *  para saber si la URL sigue pidiendo el mismo destino. */
interface DestinoBase { clave: string; punto: PosicionMapa; distancia: number; distanciaInicial: number }
export interface DestinoArbol extends DestinoBase { tipo: 'arbol'; arbol: ArbolMapa; total: number; fichaId: string }
export interface DestinoHito extends DestinoBase { tipo: 'hito'; hito: MarcadorMapa }
export type DestinoMapa = DestinoArbol | DestinoHito;
// Los hitos informativos no ofrecen guía (decisión de producto); tótems y miradores sí.
export type TipoHitoGuiable = 'totem' | 'mirador';
export const esTipoHitoGuiable = (tipo: unknown): tipo is TipoHitoGuiable => tipo === 'totem' || tipo === 'mirador';
export const claveDestinoHito = (tipo: TipoHitoGuiable, id: string) => `${tipo}:${id}`;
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
export function crearDestino(posicion: PosicionMapa | null, arboles: ArbolMapa[], fichaId: string, arbolId: string): DestinoArbol | null {
  if (!posicion || !esCoordenadaValida(posicion.lat, posicion.lng) || !fichaId || !arbolId) return null;
  const arbol = arboles.find((candidato) => candidato._id === arbolId && candidato.treeCard === fichaId);
  if (!arbol) return null;
  const punto = posicionDeArbol(arbol);
  if (!punto) return null;
  const distancia = distanciaMetros(posicion, punto);
  const total = arboles.filter((candidato) => candidato.treeCard === fichaId && posicionDeArbol(candidato)).length;
  return { tipo: 'arbol', clave: `arbol:${arbol._id}`, arbol, punto, distancia, total, fichaId, distanciaInicial: distancia };
}

// Un tótem o mirador con coordenadas válidas; nunca un hito informativo.
export function crearDestinoHito(posicion: PosicionMapa | null, hito: MarcadorMapa | null | undefined): DestinoHito | null {
  if (!posicion || !esCoordenadaValida(posicion.lat, posicion.lng) || !hito || !esTipoHitoGuiable(hito.tipo)) return null;
  const id = validarFichaId(hito.info._id);
  const punto = posicionDeArbol(hito.info);
  if (!id || !punto) return null;
  const distancia = distanciaMetros(posicion, punto);
  return { tipo: 'hito', clave: claveDestinoHito(hito.tipo, id), hito, punto, distancia, distanciaInicial: distancia };
}

export function distanciaAlDestino(posicion: PosicionMapa | null, destino: DestinoMapa | null): number | null {
  return posicion && destino ? distanciaMetros(posicion, destino.punto) : null;
}
