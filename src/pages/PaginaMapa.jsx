import React, { useEffect, useState } from 'react';
import { useParams, Outlet } from 'react-router-dom';
import MapaPrincipal from '../components/Mapa/MapaPrincipal';
import Drawer from '../components/Drawer';
import PopupHandler from '../components/Modales/PopupHandler';
import useFichaArbol from '../hooks/useFichaArboles/useFichaArbol';
import ModalReporteVisitante from '../components/Modales/ModalReporteVisitante';
//
import useConfiguracion from '../hooks/configuracion/useConfiguracion';
import DetalleCantidadArbol from '../components/Mapa/DetalleCantidadArbol';
import LocateControl from '../components/Mapa/LocateControl';
import useSistemaTrack from '../hooks/sistemaTrack/useSistemaTrack';

import ModalQRMapa from '../components/QR/ModalQRMapa';
import ModalAdvertenciaGeo from '../components/Modales/ModalAdvertenciaGeo';
import { configToastMapa } from '../helpers/ConfigToast'
import { ToastContainer, toast } from 'react-toastify';

const PaginaMapa = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalInfo, setModalInfo] = useState(null);
  const [modalType, setModalType] = useState(null);
  const [seleccionados, setSeleccionados] = useState([]);
  const [seleccionadosSenderos , setSeleccionadosSenderos]=  useState([]);
  

  const [showModalQr, setShowModalQr] = useState(false);
  

  const {getFichaArbolById} = useFichaArbol();
  const {} = useConfiguracion();
  const {QRActivate , postTackQR} = useSistemaTrack();
  const { id } = useParams();

  
  // const {filtros, setFiltros} = useConfiguracion();
  const [opciones, setOpciones] = useState([
    { id: 1, texto: 'Ficha informativa', seleccionada: true },
    { id: 2, texto: 'Arboles', seleccionada: true },
    { id: 3, texto: 'Totem', seleccionada: true },
    { id: 4, texto: 'Miradores', seleccionada: true }
  ]);


  const obtnerInformacionFicha = (id_) =>{
    getFichaArbolById(id_).then(( info ) => {
      if(info!== false )
        openModal(info, "TreeCard");
        if (QRActivate){  
          postTackQR("Ficha_Arbol",info);
        }
        
    });

  }

  const llamadaFichaArbol = () => {
    if(id !== undefined && id !== null) {
      // console.log("id", id);
      obtnerInformacionFicha(id);
     

     
    }
  }

  const abrirModalQr = () => {
    setShowModalQr(true)
  } 

  const cerrarModalQr = () => {
    setShowModalQr(false)
  }


 

  const openModal = (markerInfo, markerType) => {
    setIsModalOpen(true);
    setModalInfo(markerInfo);
    setModalType(markerType);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setModalInfo(null);
    setModalType(null);
  };


  const toggleDrawer = () => {
    setDrawerOpen(!isDrawerOpen);
  };

  const [isDrawerOpen, setDrawerOpen] = useState(false);

  // Agregar este código para deshabilitar el scroll en la página del mapa
  const disableScroll = () => {
    // Guarda la posición actual del scroll
    const scrollY = window.scrollY;
  
    // Deshabilita el scroll
    document.body.style.overflow = 'hidden';
    document.body.style.webkitOverflowScrolling = 'auto'; // Agrega esta línea

  
    // Restaura la posición de desplazamiento a la parte superior
    window.scrollTo(0, 0);
  
    // Devuelve la posición de desplazamiento original cuando se salga de la página del mapa
    return () => {
      document.body.style.overflow = 'auto';
      document.body.style.webkitOverflowScrolling = 'touch'; // Agrega esta línea
      window.scrollTo(0, scrollY);
    };
  };
  

  // Agregar este código para habilitar el scroll cuando salgas de la página del mapa
  const enableScroll = () => {
    document.body.style.overflow = 'auto';
  };

  // Usar useEffect para llamar a disableScroll cuando ingreses a la página del mapa
  useEffect(() => {
    llamadaFichaArbol();
    disableScroll();
    let watchId;
    if (navigator.geolocation) {
      watchId = navigator.geolocation.watchPosition(
        function(position) {
          // console.log("Geolocalización exitosa. Latitud: " + position.coords.latitude + ", Longitud: " + position.coords.longitude);
        },
        function(error) {
          // console.error("Error al obtener la geolocalización: " + error.message);
        }
      );
    } else {
      // console.error("Geolocalización no soportada por este navegador.");
    }

    // Usar el retorno de useEffect para llamar a enableScroll cuando salgas de la página del mapa
    return () => {
      enableScroll();
      if (watchId !== undefined) {
        navigator.geolocation.clearWatch(watchId);
      }
    };
  }, []); // Asegúrate de pasar un array vacío como segundo argumento para que se ejecute solo una vez al montar el componente

  return (
    <div className="min-h-screen flex items-center justify-center overflow-hidden bg-gray-100 relative  z-0">
      <div className="w-full">
        <div className="mx-auto relative z-0" style={{ overflow: 'hidden' }}>
          <MapaPrincipal openModal={openModal} toggleDrawer={toggleDrawer} opciones={opciones}  />
          
        </div>
      </div>
      <Drawer isDrawerOpen={isDrawerOpen} toggleDrawer={toggleDrawer}  opciones={opciones}  setOpciones ={setOpciones}  abrirModalQr={abrirModalQr} className=""  />
      {isModalOpen && <PopupHandler type={modalType} info={modalInfo} isOpen={isModalOpen} closePopup={closeModal} />}
      <ToastContainer {...configToastMapa} />
      <ModalReporteVisitante />
      <div className='relative  z-0' >
      <div>
            {/* Otros componentes de tu página */}
            {showModalQr && <ModalQRMapa obtnerInformacionFicha={obtnerInformacionFicha} cerrarModalQr={cerrarModalQr} />}
            <ModalAdvertenciaGeo toggleDrawer={toggleDrawer}/>
        </div>
    </div> 
    </div>
  );
}  

export default PaginaMapa;
