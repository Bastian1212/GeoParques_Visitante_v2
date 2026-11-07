import { useState, createContext, useEffect, useRef, type PropsWithChildren } from 'react';
import type { Tree } from '../../types';
import clienteAxiosBackVisitante from '../../config/clienteAxiosBackVisitante';
import useSistemaTrack from '../../hooks/sistemaTrack/useSistemaTrack';
import Geoposicion from '../../helpers/GeoPosicion';
import Cookies from 'js-cookie';
import { useTranslation } from 'react-i18next'; 
// Creación del contexto


function useConfiguracionValue() {
    
    // Estados para las configuraciones
    const [configuracion, setConfiguracion] = useState<Record<string, unknown>>({});

    const [filtros, setFiltros] = useState<unknown[]>([]); 
    const [opcionArbolesFiltroFicha, setOpcionArbolesFiltroFicha] = useState(false);
    const [opcionesFiltroVistaEspecies, setOpcionesFiltroVistaEspecies] = useState(false);


// -----------------------------Sugerencias----------------------------------------------
    const [correoPersona, setCorreoPersona] = useState("");
    const [gustoExperienciaGeoParques, setGustoExperienciaGeoParques] = useState<boolean | string | null>(null);
    const [gustoParque, setGustoParque] = useState<boolean | string | null>(null);  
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
    const [dataFichaReporteProblema , setDataFichaReporteProblema] = useState<{ nombreCientifico?: string; _idFicha: string } | null>(null);
    const [dataArbolReporteProblema , setDataArbolReporteProblema] = useState<Pick<Tree, '_id' | 'geometry'> | null>(null);

    const [descripcionReporteProblema , setDescripcionReporteProblema] = useState(""); 
    const [seleccionReporte, setSeleccionReporte] = useState<string[]>([]);


    //-----------------------------Encuesta inicial ----------------------------------------------
    const [encuestaInicialActivate, setEncuestaInicialActivate] = useState(true);
    const [discapacidad, setDiscapacidad] = useState<string[]>([]);
    const [rangoEtario, setRangoEtario] = useState("");
    const [genero, setGenero] = useState("");
    const [cantidadAcompanantes, setCantidadAcompanantes] = useState(0);
    const [aceptoCookies, setAceptoCookies] = useState(() => Cookies.get('userId') !== undefined && Cookies.get('userId') !== 'Anonimo');
    

    const {usuario ,getOrCreateUserId} = useSistemaTrack();



    const [sistemaDiscapasidades, setSistemaDiscapacidades] = useState<Array<{ _id: string; nombre?: string; opcion?: string }>>([]);

    const { i18n } = useTranslation();
    const [idioma, setIdioma] = useState(() => Cookies.get('idioma') === 'en' ? 'en' : 'es');

    useEffect(() => {
        void i18n.changeLanguage(idioma);
        document.documentElement.lang = idioma;
    }, [idioma, i18n]);

    const selectIdiomaI18neEncuesta= (idioma: string) => {
        if (idioma !== 'es' && idioma !== 'en') return;
        void i18n.changeLanguage(idioma);
        setIdioma(idioma);
        Cookies.set('idioma', idioma, { expires: 360 });
    }

    



    // Ejemplo de función para actualizar la configuración
    const actualizarConfiguracion = (nuevaConfig: Record<string, unknown>) => {
        setConfiguracion({ ...configuracion, ...nuevaConfig });
    };


    const getfiltros  = async () => { 
        try {
            const {data} = await clienteAxiosBackVisitante('/config-map/filtros');
            setFiltros(Array.isArray(data.data) ? data.data : []);
        } catch { setFiltros([]); }
        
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
            return false;
        }
        
    }

    useEffect(() => {
        getfiltros()

    },[])


    const bloqueoReporte = useRef(false);
    const [enviandoReporte, setEnviandoReporte] = useState(false);
    const reporteActual = useRef({ ficha: dataFichaReporteProblema, arbol: dataArbolReporteProblema, seleccion: seleccionReporte, descripcion: descripcionReporteProblema });
    reporteActual.current = { ficha: dataFichaReporteProblema, arbol: dataArbolReporteProblema, seleccion: seleccionReporte, descripcion: descripcionReporteProblema };

    const postReporteProblema = async () => {
        if (bloqueoReporte.current || !dataFichaReporteProblema?._idFicha || !seleccionReporte.length) return false;
        bloqueoReporte.current = true;
        setEnviandoReporte(true);
        const sesion = reporteActual.current;
        try {
            const { data } = await clienteAxiosBackVisitante.post('/reporte-fallo-visitante', {
                tipoReporte: seleccionReporte, idUsuario: usuario,
                descripcion: descripcionReporteProblema, tipoHito: 'Ficha_Arbol',
                hito: {
                    nombre: dataFichaReporteProblema.nombreCientifico,
                    posicionHito: dataArbolReporteProblema?.geometry ?? null,
                    _idHito: dataFichaReporteProblema._idFicha,
                    _idArbol: dataArbolReporteProblema?._id ?? null,
                },
                posicionVisitante: await Geoposicion.obtenerPosicionFormateada(),
            });
            if (data.status !== true) return false;
            const actual = reporteActual.current;
            if (actual.ficha === sesion.ficha && actual.arbol === sesion.arbol && actual.seleccion === sesion.seleccion && actual.descripcion === sesion.descripcion) {
                setSeleccionReporte([]);
                setDescripcionReporteProblema('');
                setReporteProblemaActivate(false);
            }
            return true;
        } catch { return false; }
        finally { bloqueoReporte.current = false; setEnviandoReporte(false); }
    };

    const generarInvitado = async  () => {
        await getOrCreateUserId();
    }

    const postEncuestaInicial = async () => {
        let idUsuario = null;

        await getOrCreateUserId(aceptoCookies).then((id) => {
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
            return false;
        }
        
    }


    //Sistema para texto de discapasidades
    const getDiscapacidades = async () => {
        try {
            const {data} =  await  clienteAxiosBackVisitante.get("/sistema-encuesta-inicial-opciones-dis");
            setSistemaDiscapacidades(data.data)
            

        }
        catch { /* Se conserva el estado para poder reintentar. */ }
    }

    return {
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
            enviandoReporte,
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




        };
}
const ConfiguracionContext = createContext<ReturnType<typeof useConfiguracionValue> | null>(null);
function ConfiguracionProvaider({ children }: PropsWithChildren) {
    const value = useConfiguracionValue();
    return <ConfiguracionContext.Provider value={value}>{children}</ConfiguracionContext.Provider>;
}
export { ConfiguracionProvaider };
export default ConfiguracionContext;
