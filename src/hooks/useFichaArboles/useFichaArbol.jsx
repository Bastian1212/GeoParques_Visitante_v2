import { useContext } from "react";
import FichaArbolContext from "../../context/fichaArboles/FichaArbolProvider";

const useFichaArbol = () => {
    return useContext(FichaArbolContext);
}

export default useFichaArbol;