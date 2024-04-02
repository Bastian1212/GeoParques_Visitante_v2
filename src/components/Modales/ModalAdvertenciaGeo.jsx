import React, { useState, useEffect } from 'react';
import { useTransition, animated } from 'react-spring';
import { useTranslation } from 'react-i18next';
const ModalAdvertenciaGeo = ({}) => {
    const [index, setIndex] = useState(0);
  

    const { t } = useTranslation();

    const modalAdvertencia = t('modalAdvertencia', { returnObjects: true });
  
    const transitions = useTransition(index, {
      from: { opacity: 0, transform: 'translate3d(100%,0,0)' },
      enter: { opacity: 1, transform: 'translate3d(0%,0,0)' },
      leave: { opacity: 0, transform: 'translate3d(-50%,0,0)' },
    });
  
    useEffect(() => {
      const interval = setInterval(() => {
        setIndex((prevIndex) => (prevIndex + 1) % modalAdvertencia.mensajes.length);
      }, 4000);
      return () => clearInterval(interval);
    }, []);
  
    const handleClose = (returnValue) => {
      const modal = document.getElementById('my_modal_5_advertencia');
      modal.returnValue = returnValue;
      modal.close();
    }
  
    return (
      <>
        <dialog id="my_modal_5_advertencia" className="modal modal-bottom sm:modal-middle">
          <div className="modal-box">
            <h2 className="font-bold text-lg mb-4">{modalAdvertencia.titulo}</h2>
            <div className="h-20 relative overflow-hidden">
              {transitions((style, i) => (
                <animated.div className="absolute top-0 left-0 w-full h-full flex items-center justify-center" style={style}>
                  <p className="text-justify">
                    {modalAdvertencia.mensajes[i]}
                  </p>
                </animated.div>
              ))}
            </div>
            <div className="modal-action flex justify-end space-x-2">
              <button className="btn" onClick={() => handleClose('rejected')}>{modalAdvertencia.botones.cancelar}</button>
              <button className="btn bg-green-500 text-white" onClick={() => handleClose('accepted')}>{modalAdvertencia.botones.aceptar}</button>
            </div>
          </div>
        </dialog>
      </>
    );
}

export default ModalAdvertenciaGeo;