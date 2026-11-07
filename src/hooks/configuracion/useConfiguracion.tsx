import { useContext } from "react";
import ConfiguracionContext  from "../../context/configuracion/ConfiguracionProvaider";

const useConfiguracion = () => {
    const value = useContext(ConfiguracionContext);
    if (!value) throw new Error('Falta el proveedor ConfiguracionContext');
    return value; 
}


export default useConfiguracion; 