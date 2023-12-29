import { useState,  useEffect ,createContext } from "react";
import clienteAxiosBackVisitante from "../../config/clienteAxiosBackVisitante";

import Geoposicion from "../../helpers/Geoposicion";

import Cookies from 'js-cookie';
import { v4 as uuidv4 } from 'uuid';

const SistemaTrackContext = createContext();



const SistemaTrackProvider = ({ children }) => {

    const [QRActivate, setQRActivate] = useState(false);
    const [usuario, setUsuario] = useState(null);
    // const [latlog, setLatlog] = useState({});



    useEffect(() => {
        getOrCreateUserId();
    }, [])

    const getOrCreateUserId =  async () => {
        let userId = Cookies.get('userId');
        let encuestaInicialCookie = Cookies.get('encuestaInicialActivate');
        if (!userId  && encuestaInicialCookie ) {
          userId = uuidv4();
          Cookies.set('userId', userId, { expires: 30 }); // Expira en 7 días
          setUsuario(userId);
         return userId;
        }
        
        setUsuario(userId);


      };



    const postTackVistaEspecies = async (contenidoFicha) => {
       
        let latlog = null; 
        await Geoposicion.obtenerPosicionFormateada().then((data) => {    
            
            latlog = data;
           
        })

        // const data = {
        //     origen: "Geoparques",
        //     fuente: "Geoparques_ListaExpecies",
        //     contenido : {
        //         idUsuario: usuario,
        //         tipoHito: "Ficha_Arbol",
        //         ficha : contenidoFicha,
        //         geometry : latlog

        //     }
        // }

        try {   
     
            const {data1} = await clienteAxiosBackVisitante.post("/track-sistema/", { 
                origen: "Geoparques",
            fuente: "Geoparques_ListaExpecies",
            contenido : {
                idUsuario: usuario,
                tipoHito: "Ficha_Arbol",
                ficha : contenidoFicha,
                geometry : latlog

            }
                
            })
          
        }catch (error) {
            console.log(error)
        }
    } 


    const postTackProximidadMapa = async (tipoFicha ,contenidoFicha) => {

        let latlog = null; 
        await Geoposicion.obtenerPosicionFormateada().then((data) => {    
            
            latlog = data;
           
        })

        // const data = {
        //     origen: "Geoparques",
        //     fuente: "Geoparques_ListaExpecies",
        //     contenido : {
        //         idUsuario: usuario,
        //         tipoHito: "Ficha_Arbol",
        //         ficha : contenidoFicha,
        //         geometry : latlog

        //     }
        // }

        try {   
     
            const {data1} = await clienteAxiosBackVisitante.post("/track-sistema/", { 
                origen: "Geoparques",
            fuente: "Geoparques_Proximidad",
            contenido : {
                idUsuario: usuario,
                tipoHito: tipoFicha,
                ficha : contenidoFicha,
                geometry : latlog

            }
                
            })
          
        }catch (error) {
            console.log(error)
        }

    }


    const postTackQR= async (tipoFicha ,contenidoFicha) => {
            
            let latlog = null; 
            await Geoposicion.obtenerPosicionFormateada().then((data) => {    
                
                latlog = data;
            
            })
    
            // const data = {
            //     origen: "Geoparques",
            //     fuente: "Geoparques_ListaExpecies",
            //     contenido : {
            //         idUsuario: usuario,
            //         tipoHito: "Ficha_Arbol",
            //         ficha : contenidoFicha,
            //         geometry : latlog
    
            //     }
            // }
    
            try {   
        
                const {data1} = await clienteAxiosBackVisitante.post("/track-sistema/", { 
                    origen: "Geoparques",
                fuente: "Geoparques_QR",
                contenido : {
                    idUsuario: usuario,
                    tipoHito: tipoFicha,
                    ficha : contenidoFicha,
                    geometry : latlog
    
                }
                    
                })
                
            
            }catch (error) {
                console.log(error)

            }
            setQRActivate(false);   
    
        }

        




    return (
        <SistemaTrackContext.Provider v
        value={{
            usuario,
            postTackVistaEspecies,
            postTackProximidadMapa,
            setQRActivate,
            QRActivate,
            postTackQR,
            getOrCreateUserId   
            

        }}
        >
            {children}
        </SistemaTrackContext.Provider>
    )
    

}


export {SistemaTrackProvider}
export default SistemaTrackContext;