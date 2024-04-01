import React from 'react'
import { Link } from 'react-router-dom'
import ModalQR from '../components/QR/ModalQR'
import imagen1 from '../assets/qr.png'
import imagen2 from '../assets/qr2.png'
import imagen3 from '../assets/qr3.png'
import 'react-toastify/dist/ReactToastify.css';
import { configToast } from '../helpers/ConfigToast'
import { ToastContainer, toast } from 'react-toastify';
import { useTranslation } from 'react-i18next';

const avsioErrorCodigoQR = () => { 
  toast.error('El código QR no es válido', configToast);

}



const PaginaQR = () => {

  const { t } = useTranslation(); 

  const textoPaginaQR = t('textoPaginaQR', { returnObjects: true });

  return (
    <div className="bg-white">
    <div className="px-4 py-16 mx-auto sm:max-w-xl md:max-w-full lg:max-w-screen-xl md:px-24 lg:px-8 lg:py-20 bg-white min-h-screen w-full">
      <div className="grid gap-10 lg:grid-cols-2">
        <div className="flex flex-col justify-center md:pr-8 xl:pr-0 lg:max-w-lg">
          <div className="flex items-center justify-center w-16 h-16 mb-4 rounded-full bg-teal-accent-400  text-5xl ">
          <i class='bx bx-qr-scan'></i>
          </div>
          <div className="max-w-xl mb-6">
            <h2 className="max-w-lg mb-6 font-sans text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl sm:leading-none">
              {textoPaginaQR.titulo}
              <br className="hidden md:block" />
              {textoPaginaQR.titulo2}  {' '}
              <span className="inline-block text-deep-purple-accent-400">
              {textoPaginaQR.titulo3}
              </span>
            </h2>
            <p className="text-base text-gray-700 md:text-lg">
              {textoPaginaQR.descripcion1}
            </p>
          </div>
          <div>
            
              
            {/* <Link to="/QrScan" className="inline-flex items-center font-semibold transition-colors duration-200 text-deep-purple-accent-400 hover:text-deep-purple-800">
              Escanea un código QR
            </Link> */}
           
            <button className="inline-flex items-center font-semibold transition-colors duration-200 text-deep-purple-accent-400 hover:text-deep-purple-800" data-toggle="modal" data-target="#exampleModal"  onClick={()=>document.getElementById('my_modal_3').showModal()}>
              {textoPaginaQR.boton}
            </button>
              <svg
                className="inline-block w-3 ml-2"
                fill="currentColor"
                viewBox="0 0 12 12"
              >
                <path d="M9.707,5.293l-5-5A1,1,0,0,0,3.293,1.707L7.586,6,3.293,10.293a1,1,0,1,0,1.414,1.414l5-5A1,1,0,0,0,9.707,5.293Z" />
              </svg>
            
          </div>
        </div>
        <div className="flex items-center justify-center -mx-4 lg:pl-8">
          <div className="flex flex-col items-end px-3">
            <img
              className="object-cover mb-6 rounded shadow-lg h-28 sm:h-48 xl:h-56 w-28 sm:w-48 xl:w-56"
              src={imagen2}
              alt=""
            />
            <img
              className="object-cover w-20 h-20 rounded shadow-lg sm:h-32 xl:h-40 sm:w-32 xl:w-40"
              src={imagen3}
              alt=""
            />
          </div>
          <div className="px-3">
            <img
              className="object-cover w-40 h-40 rounded shadow-lg sm:h-64 xl:h-80 sm:w-64 xl:w-80"
              src={imagen1}
              alt=""
            />
          </div>
        </div>
      </div>
    </div>
    <div className='relative  z-0' >
      <ModalQR avsioErrorCodigoQR={avsioErrorCodigoQR} />
      <ToastContainer />
    </div>

    </div>
  )
}

export default PaginaQR