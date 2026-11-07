import { useContext } from "react";
import FichaArbolContext from "../../context/fichaArboles/FichaArbolProvider";

const useFichaArbol = () => {
    const value = useContext(FichaArbolContext);
    if (!value) throw new Error('Falta el proveedor FichaArbolContext');
    return value;
}

export default useFichaArbol;