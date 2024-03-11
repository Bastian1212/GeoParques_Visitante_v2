import { useState,  useEffect, createContext } from "react";
import clienteAxiosBackVisitante from "../../config/clienteAxiosBackVisitante";

const EventosContext = createContext();

const EventosProvaider = ({ children }) => {
    // Estados básicos
    const [eventosData, setEventosData] = useState([]);
    const [trackerActive, setTrackerActive] = useState(false);
    const [dataEventoFiltro, setDataEventoFiltro] = useState([]);
   
    // Aquí podrías agregar más estados y lógica
    
    useEffect(() => {
        getEventos();

       
       
    }, []);
    
    const getEventos = async () => {
        try {
        const { data } = await clienteAxiosBackVisitante("/eventos-habilitados");
        setEventosData(data.data);
        } catch (error) {
        console.log(error);
        }
    };
    
    const getEventoByFilter = async (id) => {
        try {
        const { data } = await clienteAxiosBackVisitante(`/eventos/${id}`);
        setDataEventoFiltro(data.data);
        return data.data;
        } catch (error) {
        console.log(error);
        }
    };
    
    // const getEventosdataTracker = async () => {
    //     setEventosDataTracker(eventosData);
    //     setTrackerActive(true);
    // };
    
    return (
        <EventosContext.Provider
        value={{
            eventosData,
        
            trackerActive,
           
            dataEventoFiltro,
            setEventosData,
           
            setDataEventoFiltro,
            getEventos,
            
        }}
        >
        {children}
        </EventosContext.Provider>
    );
    }


export { EventosProvaider };
export default EventosContext;

