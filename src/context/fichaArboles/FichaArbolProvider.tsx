import { createContext, useCallback, useEffect, useRef, useState, type PropsWithChildren } from 'react';
import type { ApiResponse, HitoCard, HitoType, TreeCard } from '../../types';
import clientAxios from '../../config/ClienteAxios';

const ID_FICHA = /^[a-f\d]{24}$/i;
const esListaTextos = (valor: unknown) => valor === undefined || (Array.isArray(valor) && valor.every((item) => typeof item === 'string'));
function esFicha(valor: unknown): valor is TreeCard {
  if (!valor || typeof valor !== 'object' || !('_id' in valor) || typeof valor._id !== 'string' || !ID_FICHA.test(valor._id)) return false;
  const ficha = valor as Record<string, unknown>;
  if (ficha.binomialName !== undefined && typeof ficha.binomialName !== 'string') return false;
  if (ficha.isNative !== undefined && typeof ficha.isNative !== 'boolean') return false;
  if (!['commonName', 'images', 'origin', 'sector', 'classification', 'annexes'].every((campo) => esListaTextos(ficha[campo]))) return false;
  for (const campo of ['taxonomy', 'conservationStatus']) {
    const datos = ficha[campo];
    if (datos !== undefined && (!datos || typeof datos !== 'object' || Array.isArray(datos) || !Object.values(datos).every((dato) => typeof dato === 'string'))) return false;
  }
  return true;
}

function useFichaArbolProviderValue() {
  const [fichaArbolDataUnitaria, setFichaArbolDataUnitaria] = useState<TreeCard[]>([]);
  const [fichaArbolData, setFichaArbolData] = useState<TreeCard[]>([]);
  const [cargandoFichas, setCargandoFichas] = useState(true);
  const [errorFichas, setErrorFichas] = useState(false);
  const [isModalOpenI, setIsModalOpenI] = useState(false);
  const [modalInfo, setModalInfo] = useState<HitoCard | null>(null);
  const [modalType, setModalType] = useState<HitoType | null>(null);
  const montado = useRef(true);
  const peticion = useRef<AbortController | null>(null);
  const detalles = useRef(new Set<AbortController>());

  const reintentarFichas = useCallback(async () => {
    if (!montado.current) return;
    peticion.current?.abort();
    const controlador = new AbortController();
    peticion.current = controlador;
    setCargandoFichas(true);
    setErrorFichas(false);
    try {
      const { data } = await clientAxios.get<ApiResponse<TreeCard[]>>('/fichas', { signal: controlador.signal });
      if (!Array.isArray(data.data) || data.status === false) throw new Error('invalid-catalog');
      // Una ficha mal cargada no debe esconder a las demás; si ninguna sirve, es una falla.
      const fichas = data.data.filter(esFicha);
      if (data.data.length > 0 && fichas.length === 0) throw new Error('invalid-catalog');
      if (montado.current && !controlador.signal.aborted) setFichaArbolData(fichas);
    } catch {
      if (montado.current && !controlador.signal.aborted) setErrorFichas(true);
    } finally {
      if (montado.current && !controlador.signal.aborted) setCargandoFichas(false);
      if (peticion.current === controlador) peticion.current = null;
    }
  }, []);

  useEffect(() => {
    montado.current = true;
    void reintentarFichas();
    const solicitudesDetalle = detalles.current;
    return () => {
      montado.current = false;
      peticion.current?.abort();
      solicitudesDetalle.forEach((controlador) => controlador.abort());
      solicitudesDetalle.clear();
    };
  }, [reintentarFichas]);

  const getFichaArbolById = useCallback(async (id: string): Promise<TreeCard | null> => {
    if (!ID_FICHA.test(id) || !montado.current) return null;
    const controlador = new AbortController();
    detalles.current.add(controlador);
    try {
      const { data } = await clientAxios.get<ApiResponse<TreeCard>>(`/fichas/${id}`, { signal: controlador.signal });
      return montado.current && !controlador.signal.aborted && data.status !== false && esFicha(data.data) && data.data._id.toLowerCase() === id.toLowerCase() ? data.data : null;
    } catch {
      return null;
    } finally {
      detalles.current.delete(controlador);
    }
  }, []);

  function openModalI(markerInfo: HitoCard, markerType: HitoType) {
    setIsModalOpenI(true);
    setModalInfo(markerInfo);
    setModalType(markerType);
  }
  function closeModalI() {
    setIsModalOpenI(false);
    setModalInfo(null);
    setModalType(null);
  }

  return {
    fichaArbolDataUnitaria, setFichaArbolDataUnitaria, getFichaArbolById,
    isModalOpenI, modalInfo, modalType, openModalI, closeModalI, fichaArbolData,
    cargandoFichas, errorFichas, reintentarFichas,
  };
}
const FichaArbolContext = createContext<ReturnType<typeof useFichaArbolProviderValue> | null>(null);
function FichaArbolProvider({ children }: PropsWithChildren) {
  const value = useFichaArbolProviderValue();
  return <FichaArbolContext.Provider value={value}>{children}</FichaArbolContext.Provider>;
}
export { FichaArbolProvider };
export default FichaArbolContext;
