import type { PropsWithChildren } from 'react';
import type { HitoType, ViewpointCard } from '../../types';
import { useState, createContext, useEffect } from "react";
import clientAxios from "../../config/ClienteAxios";
import { listaApi } from '../../helpers/listaApi.ts';




function useMiradorProviderValue() {
    const [viewpointData, setViewpointData] = useState<ViewpointCard[]>([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [modalInfo, setModalInfo] = useState<ViewpointCard | null>(null);
    const [modalType, setModalType] = useState<HitoType | null>(null);



    useEffect(() => { 
        getMiradores();
    }, []);
        

    const openModal = (info: ViewpointCard, type: HitoType) => {
        setIsModalOpen(true);
        setModalInfo(info);
        setModalType(type);
    };

    const closeModal = () => {
        setIsModalOpen(false);
        setModalInfo(null);
        setModalType(null);
    };



    const getMiradores = async () => {
        try {
            const { data } = await clientAxios(`/viewpointcard`);
            setViewpointData(listaApi<ViewpointCard>(data));
        } catch { /* El catálogo conserva los últimos datos disponibles. */ }
    };

    return {
                viewpointData,
                setViewpointData,
                
                isModalOpen,
                modalInfo,
                modalType,
                openModal,
                closeModal,
            };
}
const MiradorContext = createContext<ReturnType<typeof useMiradorProviderValue> | null>(null);
function MiradorProvider({ children }: PropsWithChildren) {
  const value = useMiradorProviderValue();
  return <MiradorContext.Provider value={value}>{children}</MiradorContext.Provider>;
}
export { MiradorProvider };
export default MiradorContext;
