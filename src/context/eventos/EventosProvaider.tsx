import type { PropsWithChildren } from 'react';
import type { GardenEvent } from '../../types';
import { useState,  useEffect, createContext } from "react";
import clienteAxiosBackVisitante from "../../config/clienteAxiosBackVisitante";
import { listaApi } from '../../helpers/listaApi.ts';



function useEventosProvaiderValue() {
    // Estados básicos
    const [eventosData, setEventosData] = useState<GardenEvent[]>([]);
    const [errorEventos, setErrorEventos] = useState(false);
    const [trackerActive] = useState(false);
    const [dataEventoFiltro, setDataEventoFiltro] = useState<GardenEvent[]>([]);
   
    // Aquí podrías agregar más estados y lógica
    
    useEffect(() => {
        getEventos();

       
       
    }, []);
    
    const getEventos = async () => {
        try {
        const { data } = await clienteAxiosBackVisitante("/eventos-habilitados");
        setEventosData(listaApi<GardenEvent>(data));
        setErrorEventos(false);
        } catch { setErrorEventos(true); /* El catálogo conserva los últimos datos disponibles. */ }
    };
    
    const getEventoByFilter = async (id: string) => {
        try {
        const { data } = await clienteAxiosBackVisitante(`/eventos/${id}`);
        setDataEventoFiltro(data.data);
        return data.data;
        } catch { /* El catálogo conserva los últimos datos disponibles. */ }
    };
    
    // const getEventosdataTracker = async () => {
    //     setEventosDataTracker(eventosData);
    //     setTrackerActive(true);
    // };
    
    return {
            eventosData,
            errorEventos,
        
            trackerActive,
           
            dataEventoFiltro,
            setEventosData,
           
            setDataEventoFiltro,
            getEventos,
            getEventoByFilter,
            
        };
}
const EventosContext = createContext<ReturnType<typeof useEventosProvaiderValue> | null>(null);
function EventosProvaider({ children }: PropsWithChildren) {
  const value = useEventosProvaiderValue();
  return <EventosContext.Provider value={value}>{children}</EventosContext.Provider>;
}
export { EventosProvaider };
export default EventosContext;
