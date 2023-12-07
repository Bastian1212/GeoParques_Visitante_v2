import React, { useState, createContext, useEffect } from 'react';
import clienteAxiosBackVisitante from '../../config/clienteAxiosBackVisitante';
// Creación del contexto
const ConfiguracionContext = createContext();

const ConfiguracionProvaider = ({ children }) => {
    // Estados para las configuraciones
    const [configuracion, setConfiguracion] = useState({});

    const [filtros, setFiltros] = useState([]); 


    const [opcionArbolesFiltroFicha, setOpcionArbolesFiltroFicha] = useState(false);

    // Ejemplo de función para actualizar la configuración
    const actualizarConfiguracion = (nuevaConfig) => {
        setConfiguracion({ ...configuracion, ...nuevaConfig });
    };


    const getfiltros  = async () => { 
        const {data} = await clienteAxiosBackVisitante("/config-map/filtros"); 
        setFiltros(data.data)
        
    }

    useEffect(() => {
        getfiltros()

    },[])


    // Otras funciones y estados que necesites

    return (
        <ConfiguracionContext.Provider value={{
            configuracion,
            setConfiguracion,
            actualizarConfiguracion,
            filtros,
            setFiltros, 
            setOpcionArbolesFiltroFicha,
            opcionArbolesFiltroFicha

        }}>
            {children}
        </ConfiguracionContext.Provider>
    );
};

export { ConfiguracionProvaider };

export default ConfiguracionContext;
