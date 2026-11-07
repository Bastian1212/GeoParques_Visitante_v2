import { createContext, useCallback, useEffect, useRef, useState, type PropsWithChildren } from 'react';
import type { ApiResponse, Tree } from '../../types';
import clientAxios from '../../config/ClienteAxios';
import { distanciaMetros, posicionDeArbol } from '../../helpers/geo/distancia';

const ID_ARBOL = /^[a-f\d]{24}$/i;
function esArbol(valor: unknown): valor is Tree {
  if (!valor || typeof valor !== 'object') return false;
  const arbol = valor as Record<string, unknown>;
  if (typeof arbol._id !== 'string' || !ID_ARBOL.test(arbol._id) || typeof arbol.treeCard !== 'string' || !ID_ARBOL.test(arbol.treeCard)) return false;
  const geometria = arbol.geometry;
  if (!geometria || typeof geometria !== 'object' || !('type' in geometria) || geometria.type !== 'Point' || !('coordinates' in geometria)) return false;
  const coordenadas = geometria.coordinates;
  return Array.isArray(coordenadas) && coordenadas.length >= 2
    && coordenadas.every((coordenada) => typeof coordenada === 'number' && Number.isFinite(coordenada))
    && Math.abs(coordenadas[0]) <= 180 && Math.abs(coordenadas[1]) <= 90;
}

function useArbolesProviderValue() {
  const [treesData, setTreesData] = useState<Tree[]>([]);
  const [treeDataTracker, setTreeDataTracker] = useState<Tree[]>([]);
  const [editTree, setEditTree] = useState(false);
  const [dataTreeFiltroArbol, setdataTreeFiltroArbol] = useState<Tree[]>([]);
  const [cargandoArboles, setCargandoArboles] = useState(true);
  const [errorArboles, setErrorArboles] = useState(false);
  const montado = useRef(true);
  const peticion = useRef<AbortController | null>(null);
  const peticionFiltro = useRef<AbortController | null>(null);

  const reintentarArboles = useCallback(async () => {
    if (!montado.current) return;
    peticion.current?.abort();
    const controlador = new AbortController();
    peticion.current = controlador;
    setCargandoArboles(true);
    setErrorArboles(false);
    try {
      const { data } = await clientAxios.get<ApiResponse<Tree[]>>('/arboles-habilitados', { signal: controlador.signal });
      if (!Array.isArray(data.data) || !data.data.every(esArbol) || data.status === false) throw new Error('invalid-trees');
      if (montado.current && !controlador.signal.aborted) setTreesData(data.data);
    } catch {
      if (montado.current && !controlador.signal.aborted) setErrorArboles(true);
    } finally {
      if (montado.current && !controlador.signal.aborted) setCargandoArboles(false);
      if (peticion.current === controlador) peticion.current = null;
    }
  }, []);

  useEffect(() => {
    montado.current = true;
    void reintentarArboles();
    const intervalo = window.setInterval(() => { if (!peticion.current) void reintentarArboles(); }, 15000);
    return () => {
      montado.current = false;
      window.clearInterval(intervalo);
      peticion.current?.abort();
      peticionFiltro.current?.abort();
    };
  }, [reintentarArboles]);

  const getTreeByFilterFicha = useCallback(async (id: string): Promise<Tree[] | undefined> => {
    if (!ID_ARBOL.test(id) || !montado.current) return undefined;
    peticionFiltro.current?.abort();
    const controlador = new AbortController();
    peticionFiltro.current = controlador;
    try {
      const { data } = await clientAxios.get<ApiResponse<Tree[]>>(`/arboles-filter-ficha/${id}`, { signal: controlador.signal });
      if (!Array.isArray(data.data) || !data.data.every(esArbol) || data.status === false) return undefined;
      if (!montado.current || controlador.signal.aborted) return undefined;
      setdataTreeFiltroArbol(data.data);
      return data.data;
    } catch { return undefined; }
  }, []);

  async function getTreedataTracker() {
    setTreeDataTracker(treesData);
  }

  function filterArbolesByTrack(latVisitante: number, lngVisitante: number) {
    const ubicacion = { lat: latVisitante, lng: lngVisitante };
    setTreeDataTracker(treesData.filter((tree) => {
      const punto = posicionDeArbol(tree);
      return punto !== null && distanciaMetros(ubicacion, punto) <= 50;
    }));
  }

  return {
    treesData, setTreesData, editTree, setEditTree, dataTreeFiltroArbol,
    getTreeByFilterFicha, setdataTreeFiltroArbol, getTreedataTracker, treeDataTracker,
    setTreeDataTracker, filterArbolesByTrack, cargandoArboles, errorArboles, reintentarArboles,
  };
}
const ArbolesContext = createContext<ReturnType<typeof useArbolesProviderValue> | null>(null);
function ArbolesProvider({ children }: PropsWithChildren) {
  const value = useArbolesProviderValue();
  return <ArbolesContext.Provider value={value}>{children}</ArbolesContext.Provider>;
}
export { ArbolesProvider };
export default ArbolesContext;
