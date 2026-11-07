import { useContext } from "react";
import FichaInformativaContex from "../../context/fichaInformativa/FichaInformativaProvider";


const useFichaInformativa = () => {
    const value = useContext(FichaInformativaContex);
    if (!value) throw new Error('Falta el proveedor FichaInformativaContex');
    return value;}

export default useFichaInformativa;