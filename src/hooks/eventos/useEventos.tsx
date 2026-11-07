import { useContext } from "react";
import EventosContext from "../../context/eventos/EventosProvaider";

const useEventos = () => {
    const value = useContext(EventosContext);
    if (!value) throw new Error('Falta el proveedor EventosContext');
    return value;}


export default useEventos;
