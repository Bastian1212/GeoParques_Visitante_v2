import React, { useState , useEffect} from 'react';

import { useTransition, animated } from 'react-spring';
import { useTranslation } from 'react-i18next';
import { configToastMapa } from '../../helpers/ConfigToast';
import { ToastContainer, toast } from 'react-toastify';

const ModalPruebasDeUsabilidad = () => {

    const { t } = useTranslation();

    const modalPruebas = t('modalPruebas', { returnObjects: true });
    const [index, setIndex] = useState(0);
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

    const transitions = useTransition(modalPruebas.mensajes[index], {
      from: { opacity: 0, transform: 'translate3d(100%,0,0)' },
      enter: { opacity: 1, transform: 'translate3d(0%,0,0)' },
      leave: { opacity: 0, transform: 'translate3d(-50%,0,0)' },
    });

    useEffect(() => {
      const interval = setInterval(() => {
        setIndex((prevIndex) => (prevIndex + 1) % modalPruebas.mensajes.length);
      }, 6000);
      return () => clearInterval(interval);
    }, []);

    return (
      <>
       <dialog id="my_modal_5_usabilidad" className="modal modal-bottom sm:modal-middle">
    <div className="modal-box">
        <h2 className="font-bold text-lg mb-4">{modalPruebas.titulo}</h2>
        <div className="h-20 relative overflow-hidden">
            {!showSupport ? (
              <>
                 {transitions((style, item) => (
                <animated.div className="absolute top-0 left-0 w-full h-full flex items-center justify-center" style={style}>
                  <p className="text-justify">
                    {item}
                  </p>
                </animated.div>
              ))}
              </>
            ) : (
              <p className="whitespace-pre-wrap text-justify">
    {modalPruebas.textoApoyo}
   <a href="https://docs.google.com/forms/d/e/1FAIpQLSfDzqB6noFrHrkphnUDnOywpeN7nnYrYE5wFwQbrAvd4t4edg/viewform?usp=sf_link" target="_blank" rel="noopener noreferrer" className="text-green-500 underline inline-flex items-center mt-3">
    {modalPruebas.textoLink}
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
    {modalPruebas.textoGracias}
    <p className="whitespace-pre-wrap text-justify mt-4">{modalPruebas.saludos}</p>
</p>

            )}
        </div>
        <div className="modal-action flex justify-end space-x-2">
            {!showSupport && (
            <button className="btn" onClick={handleSupportClick}>{modalPruebas.botonApoyo}</button>

            )}
            {showCopyButton && (
                <button 
                    className="btn" 
                    onClick={() => {
                        navigator.clipboard.writeText('https://docs.google.com/forms/d/e/1FAIpQLSfDzqB6noFrHrkphnUDnOywpeN7nnYrYE5wFwQbrAvd4t4edg/viewform?usp=sf_link');
                  
                        toast.success(modalPruebas.toast);
                    }}
                >
                    {modalPruebas.botonCopiar}
                </button>
            )}
            <button className="btn bg-green-500 text-white" onClick={handleClose}>{modalPruebas.botonCerrar}</button>
        </div>
    </div>
</dialog>
      <ToastContainer {...configToastMapa} />   
      </>
    );
}

export default ModalPruebasDeUsabilidad;