import { useState,  useEffect ,createContext } from "react";
import clienteAxiosBackVisitante from "../../config/clienteAxiosBackVisitante";

import Geoposicion from "../../helpers/Geoposicion";

const SistemaTrackContext = createContext();



const SistemaTrackProvider = ({ children }) => {

    const [usuario, setUsuario] = useState("anonimo");
    // const [latlog, setLatlog] = useState({});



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

        




    return (
        <SistemaTrackContext.Provider v
        value={{
            usuario,
            postTackVistaEspecies,
            postTackProximidadMapa
            

        }}
        >
            {children}
        </SistemaTrackContext.Provider>
    )
    

}


export {SistemaTrackProvider}
export default SistemaTrackContext;