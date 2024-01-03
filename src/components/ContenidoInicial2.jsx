import React, {useState, useEffect}from 'react'
import jardin2 from '../assets/jardin2.jpg'
import { Link} from "react-router-dom"
import clienteAxiosBackVisitante from '../config/clienteAxiosBackVisitante'
const ContenidoInicial2 = () => {


    const  [titulo , setTitulo] = useState("");
    const  [contenido , setcontenido] = useState("");
    // const [id ,setId] = useState(""); 
    const getPortadaPrincipal = async () => {
        try {
           const {data} = await clienteAxiosBackVisitante.get("/info-vista-inicial/portada-inicial") 
          console.log(data)
           setTitulo(data.data[0].titulo)
           setcontenido(data.data[0]. contenido)
          //  setId(data.data[0]._id)
        } catch (error) {
            
        }
    }


    useEffect(() => {
      getPortadaPrincipal();
      
  }, [])
  return (
    <div>
            <div className="hero min-h-screen w-full" style={{backgroundImage: `url(${jardin2})`  }}>
    <div className="hero-overlay bg-opacity-60"></div>
    <div className="hero-content text-center text-neutral-content">
        <div className="max-w-md">
        <h1 className="mb-5 text-5xl font-bold text-white">{titulo}</h1>
        <p className="mb-5 text-white" >{contenido}</p>
        {/* <Link
                className="inline-flex text-white bg-green-500 border-0 py-2 px-6 focus:outline-none hover:bg-green-600 rounded text-lg"
                to={"mapa"}
              >
                Ir al Mapa
              </Link> */}
        <button className="btn btn-primary text-white bg-green-500">
            <Link to="/mapa">Ir al Mapa</Link>
        </button>
        </div>
    </div>
    </div>
    </div>
  )
}

export default ContenidoInicial2