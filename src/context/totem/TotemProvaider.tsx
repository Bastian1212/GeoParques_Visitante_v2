import type { PropsWithChildren } from 'react';
import type { HitoType, TotemCard, Trail } from '../../types';
import { useState, createContext, useEffect } from "react";
import clientAxios from "../../config/ClienteAxios";
import { listaApi } from '../../helpers/listaApi.ts';



function useTotemProviderValue() {
  const [totemData, setTotemData] = useState<TotemCard[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalInfo, setModalInfo] = useState<TotemCard | null>(null);
  const [modalType, setModalType] = useState<HitoType | null>(null);

  const [senderoData, setSenderoData] = useState<Trail | null>(null);

  useEffect(() => {
    getTotems();    
  }, []);

  const openModal = (info: TotemCard, type: HitoType) => {
    setIsModalOpen(true);
    setModalInfo(info);
    setModalType(type);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setModalInfo(null);
    setModalType(null);
  };

  const getTotems = async () => {
    try {
      const { data } = await clientAxios(`/totems`);
      setTotemData(listaApi<TotemCard>(data));
    } catch { /* El catálogo conserva los últimos datos disponibles. */ }

  };

  const getSenderoAsociado = async (id: string) => {
    try {
      const { data } = await clientAxios(`/senderos/${id}`);
      setSenderoData(data.data);
    } catch { /* El catálogo conserva los últimos datos disponibles. */ }
  }

  return {
        totemData,
        setTotemData,
        senderoData,
        getSenderoAsociado,
        


        isModalOpen,
        modalInfo,
        modalType,
        openModal,
        closeModal,
      };
}
const TotemContext = createContext<ReturnType<typeof useTotemProviderValue> | null>(null);
function TotemProvider({ children }: PropsWithChildren) {
  const value = useTotemProviderValue();
  return <TotemContext.Provider value={value}>{children}</TotemContext.Provider>;
}
export { TotemProvider };
export default TotemContext;
