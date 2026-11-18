import { createContext, useCallback, useEffect, useRef, useState, type PropsWithChildren } from 'react';
import type { ApiResponse, Tree } from '../../types';
import clientAxios from '../../config/ClienteAxios';
import { distanciaMetros, posicionDeArbol } from '../../helpers/geo/distancia';
import { ID_ARBOL, separarArbolesValidos } from '../../helpers/arboles/validarArboles';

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
  // La lista se vuelve a pedir cada 15 s: el aviso de árboles omitidos sale solo cuando cambia.
  const ultimosDescartados = useRef(0);

  const reintentarArboles = useCallback(async () => {
    if (!montado.current) return;
    peticion.current?.abort();
    const controlador = new AbortController();
    peticion.current = controlador;
    setCargandoArboles(true);
    setErrorArboles(false);
    try {
      const { data } = await clientAxios.get<ApiResponse<Tree[]>>('/arboles-habilitados', { signal: controlador.signal });
      if (!Array.isArray(data.data) || data.status === false) throw new Error('invalid-trees');
      const { validos, descartados } = separarArbolesValidos(data.data);
      // Si ningún árbol sirve, se muestra el error en vez de un mapa vacío engañoso.
      if (validos.length === 0 && descartados > 0) throw new Error('invalid-trees');
      if (descartados !== ultimosDescartados.current) {
        ultimosDescartados.current = descartados;
        if (descartados > 0) console.warn(`Árboles: se omitieron ${descartados} con datos inválidos (p. ej. coordenadas fuera de rango).`);
      }
      if (montado.current && !controlador.signal.aborted) setTreesData(validos);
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
      if (!Array.isArray(data.data) || data.status === false) return undefined;
      const { validos } = separarArbolesValidos(data.data);
      if (!montado.current || controlador.signal.aborted) return undefined;
      setdataTreeFiltroArbol(validos);
      return validos;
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
