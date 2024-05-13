import React, { useState } from 'react';
import { to } from 'react-spring';

import { configToastMapa } from '../../helpers/ConfigToast';
import { ToastContainer, toast } from 'react-toastify';
const ModalPruebasDeUsabilidad = () => {
    const [showSupport, setShowSupport] = useState(false);
    const [showCopyButton, setShowCopyButton] = useState(false);

    const handleClose = () => {
      const modal = document.getElementById('my_modal_5_usabilidad');
      modal.close();
    }

    const handleSupportClick = () => {
      setShowSupport(true);
      setShowCopyButton(true);
    }

    return (
      <>
       <dialog id="my_modal_5_usabilidad" className="modal modal-bottom sm:modal-middle">
    <div className="modal-box">
        <h2 className="font-bold text-lg mb-4">{"Aplicación en Periodo de pruebas"}</h2>
        <div className="h-auto relative overflow-hidden">
            {!showSupport ? (
              <p className="whitespace-pre-wrap text-justify">
                {"Estimado usuario, la aplicación se encuentra en periodo de pruebas, por favor tenga en cuenta que algunos elementos pueden no funcionar correctamente. Gracias por su comprensión."}
              </p>
            ) : (
              <p className="whitespace-pre-wrap text-justify">
    {"Gracias por querer apoyar en las pruebas, te dejamos un "}
   <a href="https://docs.google.com/forms/d/e/1FAIpQLSdNPL4f0QcorAkGlrlVvje9uTE3vv-wqucaFWwRTeEPydBV0A/viewform?usp=sf_link" target="_blank" rel="noopener noreferrer" className="text-green-500 underline inline-flex items-center mt-3">
    {"Link"}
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
    {"para que puedas realizar un formulario de usabilidad y nos ayudes a mejorar la aplicación. Gracias por tu apoyo."}
    <p className="whitespace-pre-wrap text-justify mt-4">{"Saludos, equipo de GeoParques."}</p>
</p>

            )}
        </div>
        <div className="modal-action flex justify-end space-x-2">
            {!showSupport && (
              <button className="btn" onClick={handleSupportClick}>{"Quiero Apoyar en las pruebas"}</button>

            )}
            {showCopyButton && (
                <button 
                    className="btn" 
                    onClick={() => {
                        navigator.clipboard.writeText('https://docs.google.com/forms/d/e/1FAIpQLSdNPL4f0QcorAkGlrlVvje9uTE3vv-wqucaFWwRTeEPydBV0A/viewform?usp=sf_link');
                  
                        toast.success('Link copiado al portapapeles');
                    }}
                >
                    {"Copiar link al portapapeles"}
                </button>
            )}
            <button className="btn bg-green-500 text-white" onClick={() => handleClose('accepted')}>{"Entendido"}</button>
        </div>
    </div>
</dialog>
      <ToastContainer {...configToastMapa} />   
      </>
    );
}

export default ModalPruebasDeUsabilidad;