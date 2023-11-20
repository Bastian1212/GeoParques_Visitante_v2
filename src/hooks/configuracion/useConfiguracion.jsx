import { useContext } from "react";
import ConfiguracionContext  from "../../context/configuracion/ConfiguracionProvaider";

const useConfiguracion = () => {
    return useContext(ConfiguracionContext); 
}


export default useConfiguracion; 