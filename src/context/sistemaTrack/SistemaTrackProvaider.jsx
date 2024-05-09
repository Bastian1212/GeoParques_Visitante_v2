import { useState,  useEffect ,createContext } from "react";
import clienteAxiosBackVisitante from "../../config/clienteAxiosBackVisitante";

import Geoposicion from '../../helpers/GeoPosicion';
import axios from "axios";
import Cookies from 'js-cookie';
import { v4 as uuidv4 } from 'uuid';
import TrackInfoDisAndNav from "../../helpers/TrackInfoDisAndNav";

const SistemaTrackContext = createContext();



const SistemaTrackProvider = ({ children }) => {


    // sirve para registrar las visitas de los usuarios a las fichas de las especies por medio de Qr 
    const [QRActivate, setQRActivate] = useState(false);


    const [usuario, setUsuario] = useState(null);
    // const [latlog, setLatlog] = useState({});



  useEffect(() => {
    const fetchData = async () => {
        const user = await getOrCreateUserId();
        postRegistroDeIngresoPersona(user);
    };

    fetchData();
}, []);

    const getOrCreateUserId =  async () => {
        let userId = Cookies.get('userId');
        let encuestaInicialCookie = Cookies.get('encuestaInicialActivate');
        let  desactivarEncuestaTemporal = Cookies.get('desactivarEncuestaTemporal' );
        if (userId !== "Anonimo"  && encuestaInicialCookie === "true" || desactivarEncuestaTemporal == "true") {
          userId = uuidv4();
          Cookies.set('userId', userId, { expires: 360 }); 
          setUsuario(userId);
         return userId;
        }else{
            setUsuario("Anonimo")
            return ("Anonimo")
        }
        

        setUsuario(userId);
        return userId;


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
     
             await clienteAxiosBackVisitante.post("/track-sistema/", { 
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


        const  postRegistroDeIngresoPersona = async (usuario) => {
            let latlog = null; 
            await Geoposicion.obtenerPosicionFormateada().then((data) => {    

                latlog = data;
            
            })
            
            try {
                 await clienteAxiosBackVisitante.post("/seguimiento-ingreso",
                {
                idUsuario: usuario,
                 posicionVisitante : latlog,
                 navegador : TrackInfoDisAndNav.getBrowserInfo(),
                 os : TrackInfoDisAndNav.getOSInfo(),
                 dispositivo : TrackInfoDisAndNav.getDeviceInfo(), 
                 ip : null,
     
     
             })
                
            } catch (error) {
                console.log(error)
                
            }
          
        
        }

        

        




    return (
        <SistemaTrackContext.Provider 
        value={{
            usuario,
            setUsuario,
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