import type { PropsWithChildren } from 'react';
import type { InformationalCard } from '../../types';
import { useState, useEffect, createContext } from "react";
import clientAxios from "../../config/ClienteAxios";
import { listaApi } from '../../helpers/listaApi.ts';



function useFichaInformativaProviderValue() {
  const [fichaInformativaData, setFichaInformativaData] = useState<InformationalCard[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const fetchData = async () => {
    try {
      const { data } = await clientAxios("/ficha-informativa-habilitados");
      setFichaInformativaData(listaApi<InformationalCard>(data));
    } catch { /* El catálogo conserva los últimos datos disponibles. */ }
  };

  useEffect(() => {
    fetchData(); // Realiza una carga inicial al montar el componente

    // Establece un intervalo para actualizar la información cada 5 minutos (300,000 ms)
    const intervalId = setInterval(fetchData, 15000);

    // Limpia el intervalo cuando el componente se desmonta para evitar fugas de memoria
    return () => clearInterval(intervalId);
  }, []);

  const openModal = () => {
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
  };

  return {
        fichaInformativaData,
        isModalOpen,
        openModal,
        closeModal,
      };
}
const FichaInformativaContex = createContext<ReturnType<typeof useFichaInformativaProviderValue> | null>(null);
function FichaInformativaProvider({ children }: PropsWithChildren) {
  const value = useFichaInformativaProviderValue();
  return <FichaInformativaContex.Provider value={value}>{children}</FichaInformativaContex.Provider>;
}
export { FichaInformativaProvider };
export default FichaInformativaContex;
