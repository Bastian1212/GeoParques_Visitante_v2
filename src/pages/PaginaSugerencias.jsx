import React, { useState } from 'react';
import useConfiguracion from '../hooks/configuracion/useConfiguracion';
import 'react-toastify/dist/ReactToastify.css';
import { configToast } from '../helpers/ConfigToast';
import { ToastContainer, toast } from 'react-toastify';
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next';



const PaginaSugerencias = () => {

  const { t } = useTranslation();
  const [rating, setRating] = useState(null);
  const {gustoExperienciaGeoParques, setGustoExperienciaGeoParques, gustoParque, setGustoParque, correoPersona, setCorreoPersona, opinion, setOpinoion,  postSugerencia } = useConfiguracion();
  const enviarSugerencia = (e) => {
    e.preventDefault();
  
    console.log(gustoExperienciaGeoParques, gustoParque, correoPersona, opinion);

    const regexCorreo = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

    if (!regexCorreo.test(correoPersona)) {
        toast.error('Por favor, ingresa un correo electrónico válido', configToast);
        return;
    }

    if (gustoExperienciaGeoParques === null) {
        toast.error('Por favor, ingresa si te gustó la experiencia de GeoParques', configToast);
        return;
    }

    if (gustoParque === null) { 
        toast.error('Por favor, ingresa si te gustó el parque', configToast);
        return;
    } 

    if (opinion.trim() === "") {  
        toast.error('Por favor, ingresa tu Comentarios', configToast);
        return;
    }
    postSugerencia().then((res) => {
        console.log(res);
        if (res === true) {
            toast.success('Sugerencia enviada con éxito', configToast);
            setCorreoPersona("");
            setGustoExperienciaGeoParques(null);
            setGustoParque(null);
            setOpinoion("");
        } else {
            toast.error('Error al enviar sugerencia', configToast);
        }
    });

    
  };



  
  const sugerencia = t('sugerencia', { returnObjects: true });  
  return (
    <section  className="text-gray-600 body-font relative">
      <div className="absolute inset-0 bg-gray-300">
        <iframe
          width="100%"
          height="100%"
          style={{ filter: 'grayscale(1) contrast(1.2) opacity(0.4)' }}
          frameBorder="0"
          marginHeight="0"
          marginWidth="0"
          title="map"
          scrolling="no"
          src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3065.0575998831023!2d-73.2544313237792!3d-39.805699750487015!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x9615eddd6d6f6b23%3A0xeb3e567c6923efc4!2sJard%C3%ADn%20Bot%C3%A1nico%20UACh!5e0!3m2!1ses-419!2scl!4v1699207337837!5m2!1ses-419!2scl"
        ></iframe>
      </div>
      <div className="container px-5 py-24 mx-auto flex">
        <div onSubmit={ () => enviarSugerencia} className="lg:w-1/3 md:w-1/2 bg-white rounded-lg p-8 flex flex-col md:ml-auto w-full mt-10 md:mt-0 relative z-10 shadow-md">
          <h2 className="text-gray-900 text-lg mb-1 font-medium title-font">{sugerencia.texto.textoH2 }</h2>
          <p className="leading-relaxed mb-5 text-gray-600">
            {sugerencia.texto.textoP}
          </p>
          <form onSubmit={enviarSugerencia}>
          <div className="relative mb-4">
            <label htmlFor="email" className="leading-7 text-sm text-gray-600">
              {sugerencia.textoInput.textoCorreo}
            </label>
            <input
              type="email"
              value={correoPersona}
              onChange={(e) => setCorreoPersona(e.target.value)}
              id="correoPersona"
              name="correoPersona"
              className="w-full bg-white rounded border border-gray-300 focus:border-green-500 focus:ring-2 focus:ring-green-200 text-base outline-none text-gray-700 py-1 px-3 leading-8 transition-colors duration-200 ease-in-out"
            />
          </div>
          <div className="relative mb-4">
            <label htmlFor="experience" className="leading-7 text-sm text-gray-600">
              {sugerencia.textoInput.textoExperiencia}
            </label>
            <div className="flex  space-x-4">
              <label>
                <input
                  type="radio"
                  id="experience-yes"
                  name="experience"
                  value={true}
                  onChange={(e) => setGustoExperienciaGeoParques(e.target.value)}
                  className="form-radio text-green-500"
                />
                {sugerencia.check.checkSi}
              </label>
              <label>
                <input
                  type="radio"
                  id="experience-no"
                  name="experience"
                  value={false}
                  onChange={(e) => setGustoExperienciaGeoParques(e.target.value)}
                />
                {sugerencia.check.checkNo}
              </label>
            </div>
          </div>
          <div className="relative mb-4">
            <label htmlFor="park" className="leading-7 text-sm text-gray-600">
              {sugerencia.textoInput.textoParque}
            </label>
            <div className="flex  space-x-4">
              <label>
                <input
                  type="radio"
                  id="park-yes"
                  name="park"
                  value={true}
                  onChange={(e) => setGustoParque(e.target.value)}
                  className="form-radio text-green-500"
                />
                 {sugerencia.check.checkSi}
              </label>
              <label>
                <input
                  type="radio"
                  id="park-no"
                  name="park"
                  value={false}
                  onChange={(e) => setGustoParque(e.target.value)}
                  className="form-radio text-green-500"
                />
                {sugerencia.check.checkNo}
              </label>
            </div>
          </div>
{/* 
          <div className="rating rating-lg">
  <input type="radio" name="rating-10" className="mask mask-star-2" checked={rating === 1} onChange={() => setRating(1)} />
  <input type="radio" name="rating-10" className="mask mask-star-2 mask-half-1" checked={rating === 2} onChange={() => setRating(2)} />
  <input type="radio" name="rating-10" className="mask mask-star-2 mask-half-2" checked={rating === 3} onChange={() => setRating(3)} />
  <input type="radio" name="rating-10" className="mask mask-star-2 mask-half-1" checked={rating === 4} onChange={() => setRating(4)} />
  <input type="radio" name="rating-10" className="mask mask-star-2 mask-half-2" checked={rating === 5} onChange={() => setRating(5)} />
  <input type="radio" name="rating-10" className="mask mask-star-2 mask-half-1" checked={rating === 6} onChange={() => setRating(6)} />
  <input type="radio" name="rating-10" className="mask mask-star-2 mask-half-2" checked={rating === 7} onChange={() => setRating(7)} />
  <input type="radio" name="rating-10" className="mask mask-star-2 mask-half-1" checked={rating === 8} onChange={() => setRating(8)} />
  <input type="radio" name="rating-10" className="mask mask-star-2 mask-half-2" checked={rating === 9} onChange={() => setRating(9)} />
  <input type="radio" name="rating-10" className="mask mask-star-2" checked={rating === 10} onChange={() => setRating(10)} />
</div> */}
    

          <div className="relative mb-4">
            <label htmlFor="message" className="leading-7 text-sm text-gray-600">
              {sugerencia.textoInput.textoComentarios}
            </label>
            <textarea
              id="message"
              name="message"
              value={opinion}
              onChange={(e) => setOpinoion(e.target.value)}
              className="w-full bg-white rounded border border-gray-300 focus:border-green-500 focus:ring-2 focus:ring-green-200 h-32 text-base outline-none text-gray-700 py-1 px-3 resize-none leading-6 transition-colors duration-200 ease-in-out"
            ></textarea>
          </div>
          <button  className="text-white bg-green-500 border-0 py-2 px-6 focus:outline-none hover:bg-green-600 rounded text-lg">
            {sugerencia.textoBoton.botonEnviar}
          </button>
          </form>
         
          <a href="https://docs.google.com/forms/d/e/1FAIpQLSdNPL4f0QcorAkGlrlVvje9uTE3vv-wqucaFWwRTeEPydBV0A/viewform?usp=sf_link" target="_blank" rel="noopener noreferrer" className="text-green-500 inline-flex items-center mt-3">
            {sugerencia.textoBoton.botonAgendar}{' '}
            <svg
              className="w-4 h-4 ml-2"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth="2"
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              {/* Aquí iría el contenido del SVG */}
            </svg>
          </a>
        </div>
      </div>
      <ToastContainer />
    </section>
  );
};

export default PaginaSugerencias;
