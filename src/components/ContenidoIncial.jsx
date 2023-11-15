import React, {useState, useEffect} from 'react'
import { Link} from "react-router-dom"
import clienteAxiosBackVisitante from '../config/clienteAxiosBackVisitante'
const ContenidoIncial = () => {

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
        <section class="text-gray-600 body-font">
    <div class="container mx-auto flex px-5 py-24 items-center justify-center flex-col">
        {/* <img class="lg:w-2/6 md:w-3/6 w-5/6 mb-10 object-cover object-center rounded" alt="hero" src="https://cloudfront-us-east-1.images.arcpublishing.com/palco/SUUJAMM3SJGLRKCYHKATXPNIK4.jpg"></img> */}
        <div class="text-center lg:w-2/3 w-full">
        <h1 class="title-font sm:text-4xl text-3xl mb-4 font-medium text-gray-900">{titulo}</h1>
        <p class="mb-8 leading-relaxed">{contenido}</p>
        <div class="flex justify-center">
           
            <Link
                className="inline-flex text-white bg-green-500 border-0 py-2 px-6 focus:outline-none hover:bg-green-600 rounded text-lg"
                to={"mapa"}
              >
                ir al Mapa
              </Link>
            <button class="ml-4 inline-flex text-gray-700 bg-gray-100 border-0 py-2 px-6 focus:outline-none hover:bg-gray-200 rounded text-lg">Escanear QR</button>
        </div>
        </div>
    </div>
    </section>
  )
}

export default ContenidoIncial