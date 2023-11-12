import { useContext } from "react";
import FichaInformativaContex from "../../context/fichaInformativa/FichaInformativaProvider";


const useFichaInformativa = () => {
    return useContext(FichaInformativaContex)
}

export default useFichaInformativa;