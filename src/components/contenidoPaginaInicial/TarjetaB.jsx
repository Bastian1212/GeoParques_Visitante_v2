
import React, {useState, useEffect} from 'react'
import { Link } from 'react-router-dom';
import clienteAxiosBackVisitante from '../../config/clienteAxiosBackVisitante';
import useConfiguracion from '../../hooks/configuracion/useConfiguracion';


const TarjetaB = () => {
  const {idioma} = useConfiguracion();
  const  [titulo , setTitulo] = useState("");
  const  [contenido , setContenido] = useState("");
  const [id ,setId] = useState("");
  const [textoSuperior, setTextoSuperior] = useState("");
  const [botonLeerMas, setBotonLeerMas] = useState("");
  const getTarjeta = async () => {
    try {
       const {data} = await clienteAxiosBackVisitante.get(`/info-vista-inicial/tarjeta-inicial/B-${idioma}`) 
    //    setData(data.data)
       setId(data.data[0]._id)
       setTitulo(data.data[0].titulo)
       setContenido(data.data[0].contenido)
       setTextoSuperior(data.data[0].textoSuperior)
       setBotonLeerMas(data.data[0].botonLeerMas)
      //  setId(data.data[0]._id)
    } catch (error) {

    }
  };

  const limitContent = (content, limit = 60) => {
    const words = content.split(' ');
    if (words.length > limit) {
        return words.slice(0, limit).join(' ') + '...';
    }
    return content;
};

  useEffect(() => {
    if(idioma){
      getTarjeta();
    }

  }, [idioma])
  return (
    <>
        <>
    <div className="p-12   bg-white flex flex-col items-start rounded-lg shadow-md">
      <span className="inline-block py-1 px-2 rounded bg-green-50 text-green-500 text-xs font-medium tracking-widest">{textoSuperior}</span>
      <h2 className="sm:text-3xl text-2xl title-font font-medium text-gray-900 mt-4 mb-4">{titulo}</h2>
      <p className="leading-relaxed mb-8 text-justify">{limitContent(contenido)}</p>
      <div className="flex items-center flex-wrap pb-4 mb-4 border-b-2 border-gray-100 mt-auto w-full">
        {<Link to={`/geo-blog/${id}`} className="text-green-500 inline-flex items-center">{botonLeerMas}</Link>}
        <svg className="w-4 h-4 ml-2" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path d="M5 12h14"></path>
          <path d="M12 5l7 7-7 7"></path>
        </svg>
        <span className="text-gray-400 mr-3 inline-flex items-center ml-auto leading-none text-sm pr-3 py-1 border-r-2 border-gray-200">
          <svg className="w-4 h-4 mr-1" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
            <circle cx="12" cy="12" r="3"></circle>
          </svg>
        </span>
        <span className="text-gray-400 inline-flex items-center leading-none text-sm">
          <svg className="w-4 h-4 mr-1" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
            <path d="M21 11.5a8.38 8.38 0 01-.9 3.8 8.5 8.5 0 01-7.6 4.7 8.38 8.38 0 01-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 01-.9-3.8 8.5 8.5 0 014.7-7.6 8.38 8.38 0 013.8-.9h.5a8.48 8.48 0 018 8v.5z"></path>
          </svg>
        </span>
      </div>

          </div>
    </>
    </>
  )
}

export default TarjetaB