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


    // para activar la geolocalizacion del usuario, en donde se muestran las esepcies mas cercanas a el (100 metrod a la redonda)
    const [activateGeoProximidad, setActivateGeoProximidad] = useState(false);
    const [trackerActive, setTrackerActive] = useState(false);

    // como se va a mostrar la informacion de los arboles en el mapa 
    // data_inicial_mapa -> se muestra todos los arboles  activados en el mapa
    // data_filtrada_buscador -> se muestra los arboles filtrados por el buscador, tanto el del  buscador del mapa o 
    // del vista Especies 
    // data_por_proximidad -> se muestra los arboles filtrados por la proximidad del usuario, cuales estan mas cerca del usuario

    // se inicualiza con data_inicial_mapa
    const [tipoDeDataMapa, setTipoDeDataMapa] = useState("data_inicial_mapa");




    const [reporteProblemaActivate , setReporteProblemaActivate] = useState(false);
    const [idArbolReporteProblema , setIdArbolReporteProblema] = useState(null);
    const [idFichaReporteProblema , setIdFichaReporteProblema] = useState(null);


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
            postSugerencia,
            activateGeoProximidad,
            setActivateGeoProximidad, 
            tipoDeDataMapa,
            setTipoDeDataMapa, 
            trackerActive,
            setTrackerActive,
            setReporteProblemaActivate,
            setIdFichaReporteProblema, 
            setIdArbolReporteProblema,
            reporteProblemaActivate,
            idArbolReporteProblema,
            idFichaReporteProblema
            



        }}>
            {children}
        </ConfiguracionContext.Provider>
    );
};

export { ConfiguracionProvaider };

export default ConfiguracionContext;
