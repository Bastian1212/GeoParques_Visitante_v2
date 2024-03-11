import { useContext } from "react";
import EventosContext from "../../context/eventos/EventosProvaider";

const useEventos = () => {
    return useContext(EventosContext)
}


export default useEventos;
