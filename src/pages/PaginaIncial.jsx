import React from 'react';
import { Carousel } from 'react-responsive-carousel';
import 'react-responsive-carousel/lib/styles/carousel.min.css';

import ContenidoIncial from '../components/ContenidoIncial';

import TarjetaA from '../components/contenidoPaginaInicial/TarjetaA';
import TarjetaB from '../components/contenidoPaginaInicial/TarjetaB';
import CarouselPrueba2 from '../components/carousel/CarouselPrueba2';
import ImageCarousel from '../components/carousel/ImageCarousel';
import Eventos from '../components/contenidoPaginaInicial/Eventos';
import ModalEncuestaInicial from '../components/Modales/ModalEncuestaInicial';
import ModalPruebasDeUsabilidad from '../components/Modales/ModalPruebasDeusabilidad';
import ContenidoInicial2  from '../components/ContenidoInicial2';
import Footer from '../components/footer/Footer';
import Cookies from 'js-cookie';
const PaginaIncial = () => {
  const encuestaInicialActivateCookie = Cookies.get('encuestaInicialActivate');
  return (
    <div className="bg-gray-100 min-h-screen">
      {/* Encabezado */}
      {/* <header className="bg-white shadow py-6 px-6  border border-black rounded-md flex justify-between items-center">
        <div className="container mx-auto">
          <h1 className="text-3xl font-bold tracking-tight text-gray-900">Jardin Botanico UACH</h1>
        </div>
        <div className="bg-gray-300 w-16 h-8 rounded-md flex justify-center items-center">
          <span className="text-gray-600">19°C</span>
        </div>
      </header> */}

    

      {/* Cuerpo */}
      <main className="overflow-x-hidden">

       
        {/* <ContenidoIncial/> */}

        <ContenidoInicial2/>
        <div className="border-t  mb-2" />
        
        {/* <ImageCarousel/> */}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4   mt-4 ">

          
          {/* Contenido A */}
          <TarjetaA/>

          {/* Contenido B */}
          <TarjetaB/>
        </div>
        <div className="border-t  mb-2" />
        <div>
          <Eventos/>
        </div>
        <div className="border-t mt-5 " />
      </main>

      {encuestaInicialActivateCookie !== 'true' ? <ModalEncuestaInicial/> : null}
      <ModalPruebasDeUsabilidad/>
      

      
      
      

      {/* Pie de página */}
      <Footer/>


    </div>
  );
};

export default PaginaIncial;
