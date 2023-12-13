import React, { useState, createContext, useEffect } from 'react';
import clienteAxiosBackVisitante from '../../config/clienteAxiosBackVisitante';
// Creación del contexto
const ConfiguracionContext = createContext();

const ConfiguracionProvaider = ({ children }) => {
    // Estados para las configuraciones
    const [configuracion, setConfiguracion] = useState({});

    const [filtros, setFiltros] = useState([]); 


    const [opcionArbolesFiltroFicha, setOpcionArbolesFiltroFicha] = useState(false);

    const [correoPersona, setCorreoPersona] = useState("");
    const [gustoExperienciaGeoParques, setGustoExperienciaGeoParques] = useState(null);
    const [gustoParque, setGustoParque] = useState(null);  
    const [opinion, setOpinoion] = useState("");


    // Ejemplo de función para actualizar la configuración
    const actualizarConfiguracion = (nuevaConfig) => {
        setConfiguracion({ ...configuracion, ...nuevaConfig });
    };


    const getfiltros  = async () => { 
        const {data} = await clienteAxiosBackVisitante("/config-map/filtros"); 
        setFiltros(data.data)
        
    }

    const postSugerencia = async () => {
        try {
            const {data} = await clienteAxiosBackVisitante.post("/sugerencia", 
            {
            correoPersona : correoPersona,
            gustoExperienciaGeoParque : gustoExperienciaGeoParques, 
            gustoParque : gustoParque, 
            opinion : opinion
            });
            return data.status;
            
        } catch (error) {
            return error.response.data.status;
        }
        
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
            opcionArbolesFiltroFicha,
            correoPersona,
            setCorreoPersona,
            gustoExperienciaGeoParques,
            setGustoExperienciaGeoParques,
            gustoParque,
            setGustoParque,
            opinion,   
            setOpinoion,
            postSugerencia


        }}>
            {children}
        </ConfiguracionContext.Provider>
    );
};

export { ConfiguracionProvaider };

export default ConfiguracionContext;
