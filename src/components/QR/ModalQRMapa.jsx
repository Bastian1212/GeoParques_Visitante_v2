import React from 'react'
import { Scanner } from '@yudiel/react-qr-scanner';
import { useNavigate } from 'react-router-dom';
import 'react-toastify/dist/ReactToastify.css';

import useSistemaTrack from '../../hooks/sistemaTrack/useSistemaTrack';

const ModalQRMapa = ({obtnerInformacionFicha,cerrarModalQr }) => {
    const navigate = useNavigate();
    const {setQRActivate} = useSistemaTrack();
  

    const handleResult = (text, result) => {
      const url = new URL(text);
      const ruta = url.pathname
      if (!ruta.startsWith('/mapa/ficha-arbol/')) {
        avsioErrorCodigoQR();
        return;
      }
      setQRActivate(true);
  
      
      const idArbol = ruta.split("/").pop();


      document.getElementById('my_modal_3_mapa').close();
      cerrarModalQr();
      obtnerInformacionFicha(idArbol)
      return;
    };
  
    const handleError = (error) => {
      // console.error(error?.message);
    };

    const handleButtonClick = () => {
      cerrarModalQr();
      
  }
  
  
    return (
      <>
        <dialog id="my_modal_3_mapa" className="modal">
          <div className="modal-box  bg-white">
            <form method="dialog">
              <button className="btn btn-sm btn-circle btn-ghost absolute right-2 top-2" onClick={handleButtonClick}>✕</button>
            </form>
            <div className="flex flex-col items-center justify-center">
              <Scanner
                onResult={handleResult}
                onError={handleError}
                styles={{
                  container: { width: '100%', height: '100%', borderRadius: '20px'  }, // Cambia el tamaño del contenedor aquí
                  video: { width: '100%', height: '100%' } // Cambia el tamaño del video aquí
                }}
                components={{
                  audio: false, // Intenta desactivar el sonido aquí
                }}
  
  
              
                stopDecoding={true}
               
               
              />
            </div>
          </div>
        </dialog>
      </>
    );
}

export default ModalQRMapa