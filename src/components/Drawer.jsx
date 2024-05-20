import React, { useState } from 'react';
import OpcionMarcadores from './OpcionMarcadores/OpcionMarcadores';
import BuscadorMapa from './buscador/BuscadorMapa';

import useConfiguracion from '../hooks/configuracion/useConfiguracion';
import { useTranslation } from 'react-i18next';

const Drawer = ({setDrawerOpen, isDrawerOpen, toggleDrawer , opciones,  setOpciones, abrirModalQr}) => {


  const { t } = useTranslation();
  const { activateGeoProximidad , setActivateGeoProximidad , setTrackerActive} = useConfiguracion();

  // Función para manejar el cambio de selección
  const handleSelectionChange = id => {
    setOpciones(opciones.map(opcion => 
      opcion.id === id ? { ...opcion, seleccionada: !opcion.seleccionada } : opcion
    ));
  };
const handleGeoProximidad = () => {
  
  if (!activateGeoProximidad) {
  setActivateGeoProximidad(false);
  }else{
    setActivateGeoProximidad(!activateGeoProximidad);
      setTrackerActive(false);
      return;
  }
  toggleDrawer();
  const modal = document.getElementById('my_modal_5_advertencia');
  modal.showModal();
  new Promise((resolve, reject) => {
    modal.addEventListener('close', function onClose() {
      modal.removeEventListener('close', onClose);
      if (modal.returnValue === 'accepted') {
        resolve();
      } else {
        reject();
      }
    });
  })
    .then(() => {
      setActivateGeoProximidad(!activateGeoProximidad);
      setTrackerActive(false);
    })
    .catch(() => {
      
    });
}

  const handleModalQR= async() => {
    await abrirModalQr();
    toggleDrawer();
    document.getElementById('my_modal_3_mapa').showModal()
  }
  
  const textoDrawer = t('textoDrawer', { returnObjects: true });


  return (
    <div>
      <div className={`drawer ${isDrawerOpen ? 'open' : ''}`}>
        <input id="my-drawer" type="checkbox" className="drawer-toggle" checked={isDrawerOpen} readOnly />
        <div className="drawer-content">
          {/* Page content here */}
        </div>
        <div className="drawer-side">
          <label htmlFor="my-drawer" aria-label="close sidebar" className="drawer-overlay" onClick={toggleDrawer}></label>
          <ul className="menu p-4 w-80 min-h-full bg-white text-base-content"> {/* Añadido mt-16 para margen superior */}
          <div className='mt-16'>

      
            <BuscadorMapa     toggleDrawer={toggleDrawer} />
          

           
          <hr className="my-4 border-green-500 border-opacity-25" /> {/* Este es el separador */}
          <div className="overflow-y-auto ">
              {/* Suponiendo que este es tu buscador */}
            
              <p className="text-lg font-bold text-gray-800">{textoDrawer.marcadores}</p>
            </div>
            

              {/* Sidebar content here */}
              {opciones.map((opcion, index) => (
                <li key={opcion.id} className="my-2  ">
                  <OpcionMarcadores
                    key={index}
                    opcion={opcion.texto}
                    seleccionada={opcion.seleccionada}
                    onClick={() => handleSelectionChange(opcion.id)}
                  />
                </li>
              ))}
            </div>
            <hr className="my-4 border-green-500 border-opacity-25" /> {/* Este es el separador */}
            
            <div className="overflow-y-auto mb-2">
              {/* Suponiendo que este es tu buscador */}
            
              <p className="text-lg font-bold text-gray-800">{textoDrawer.servicios}</p>
            </div>
            <button 
              onClick={() => handleGeoProximidad()}
              className={`btn btn-block sm:btn-sm md:btn-md  ${activateGeoProximidad ? 'bg-yellow-600' : 'bg-green-500'} text-white mb-4`}
            >
              {activateGeoProximidad ? textoDrawer.geoProximidad.detener : textoDrawer.geoProximidad.iniciar}
            </button>
            <button className="btn btn-block bg-green-500   text-white " data-toggle="modal" data-target="#exampleModal"  onClick={()=> handleModalQR() }>{textoDrawer.escanearQR}</button>

            <hr className="my-4 border-green-500 border-opacity-25" /> {/* Este es el separador */}
          </ul>
        </div>
      </div>
    </div>
  );
};

export default Drawer;
