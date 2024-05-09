import React, { useState, createContext, useEffect } from 'react';
import clienteAxiosBackVisitante from '../../config/clienteAxiosBackVisitante';
import useSistemaTrack from '../../hooks/sistemaTrack/useSistemaTrack';
import Geoposicion from '../../helpers/GeoPosicion';
import Cookies from 'js-cookie';
import { useTranslation } from 'react-i18next'; 
// Creación del contexto
const ConfiguracionContext = createContext();

const ConfiguracionProvaider = ({ children }) => {
    
    // Estados para las configuraciones
    const [configuracion, setConfiguracion] = useState({});

    const [filtros, setFiltros] = useState([]); 
    const [opcionArbolesFiltroFicha, setOpcionArbolesFiltroFicha] = useState(false);
    const [opcionesFiltroVistaEspecies, setOpcionesFiltroVistaEspecies] = useState(false);


// -----------------------------Sugerencias----------------------------------------------
    const [correoPersona, setCorreoPersona] = useState("");
    const [gustoExperienciaGeoParques, setGustoExperienciaGeoParques] = useState(null);
    const [gustoParque, setGustoParque] = useState(null);  
    const [opinion, setOpinoion] = useState("");


    //-----------------------------Geolocalizacion----------------------------------------------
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



    //-----------------------------Reporte de problemas----------------------------------------------
    const [reporteProblemaActivate , setReporteProblemaActivate] = useState(false);
    const [dataFichaReporteProblema , setDataFichaReporteProblema] = useState(null);
    const [dataArbolReporteProblema , setDataArbolReporteProblema] = useState(null);

    const [descripcionReporteProblema , setDescripcionReporteProblema] = useState(""); 
    const [seleccionReporte, setSeleccionReporte] = useState([]);


    //-----------------------------Encuesta inicial ----------------------------------------------
    const [encuestaInicialActivate, setEncuestaInicialActivate] = useState(true);
    const [discapacidad, setDiscapacidad] = useState([]);
    const [rangoEtario, setRangoEtario] = useState("");
    const [genero, setGenero] = useState("");
    const [cantidadAcompanantes, setCantidadAcompanantes] = useState(0);
    const [aceptoCookies, setAceptoCookies] = useState(false);
    

    const {usuario ,getOrCreateUserId} = useSistemaTrack();



    const [sistemaDiscapasidades, setSistemaDiscapacidades] = useState();

    const { t, i18n } = useTranslation();
    const [idioma, setIdioma] = useState("null");

    useEffect(() => { 
        getIdiomacookie();
        getCookiesEncuesta();


    },  [])



    const getCookiesEncuesta = () => { 
        let encuestaInicialCookie = Cookies.get('encuestaInicialActivate');

        

        if (!encuestaInicialCookie) {
            setAceptoCookies(false);

          
        }
        else{
            setAceptoCookies(true);
        }
        
       
    } 


    const getIdiomacookie = () => {
        let idiomaCookie = Cookies.get('idioma');
        if (!idiomaCookie) {
            setIdioma("es");
            i18n.changeLanguage("es");

        }   
        else{
            setIdioma(idiomaCookie);
            i18n.changeLanguage(idiomaCookie);
        }
    }


    const selectIdiomaI18neEncuesta= (idioma) => {
        i18n.changeLanguage(idioma);
        setIdioma(idioma);
        Cookies.set('idioma', idioma, { expires: 360 });
    }

    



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


    const postReporteProblema = async () => {

        let latlog = null; 
        await Geoposicion.obtenerPosicionFormateada().then((data) => {    
            
            latlog = data;
           
        })


        try {
            const {data} = await clienteAxiosBackVisitante.post("/reporte-fallo-visitante", {
                tipoReporte: seleccionReporte,
                idUsuario: usuario,
                descripcion: descripcionReporteProblema,
                tipoHito: "Ficha_Arbol",
                hito: {
                    nombre: dataFichaReporteProblema.nombreCientifico,
                    posicionHito: dataArbolReporteProblema.geometry,
                    _idHito: dataFichaReporteProblema._idFicha,
                    _idArbol:  dataArbolReporteProblema._id
                },
                posicionVisitante: latlog
             
                
               
            })
            setSeleccionReporte([]);
            setDescripcionReporteProblema("")
            setReporteProblemaActivate(false);
            setDataArbolReporteProblema(null);
            setDataFichaReporteProblema(null);

            return data.status;
            
        } catch (error) {
            return error.response.data.status;
        }
        
    }

    const generarInvitado = async  () => {
        await getOrCreateUserId();
    }

    const postEncuestaInicial = async () => {
        let idUsuario = null;

        await getOrCreateUserId().then((id) => {
            idUsuario = id;
        })



        
       
        try {
         
            const {data} = await clienteAxiosBackVisitante.post("/encuesta-inicial", {
                idUsuario: idUsuario,
                rangoEtario: rangoEtario,
                discapacidad: discapacidad,
                genero: genero,
                cantidadAcompañantes: cantidadAcompanantes,
                idiomaPersona: idioma,
                
                validador: {
                    aceptoCookies : aceptoCookies,
                }
            })
            setDiscapacidad([]);
            setRangoEtario("");
            setGenero("");
            setCantidadAcompanantes(0);
            return data.status;
            
        } catch (error) {
            return error.response.data.status;
        }
        
    }


    //Sistema para texto de discapasidades
    const getDiscapacidades = async () => {
        try {
            const {data} =  await  clienteAxiosBackVisitante.get("/sistema-encuesta-inicial-opciones-dis");
            setSistemaDiscapacidades(data.data)
            

        }
        catch (error) {
            console.log(error)
        }
    }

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
            reporteProblemaActivate,
            seleccionReporte,
            setSeleccionReporte,
            descripcionReporteProblema,
            setDescripcionReporteProblema, 
            setDataFichaReporteProblema, 
            setDataArbolReporteProblema, 
            postReporteProblema,
            encuestaInicialActivate,
            setEncuestaInicialActivate,
            discapacidad,
            setDiscapacidad,
            rangoEtario,
            setRangoEtario,
            genero,
            setGenero,
            cantidadAcompanantes,
            setCantidadAcompanantes,
            aceptoCookies,
            setAceptoCookies,
            postEncuestaInicial, 
            getDiscapacidades,
            sistemaDiscapasidades,
            setSistemaDiscapacidades, 
            idioma,
            setIdioma,
            selectIdiomaI18neEncuesta,
            opcionesFiltroVistaEspecies,
            setOpcionesFiltroVistaEspecies, 
            generarInvitado




        }}>
            {children}
        </ConfiguracionContext.Provider>
    );
};

export { ConfiguracionProvaider };

export default ConfiguracionContext;
