import React, { useEffect } from 'react';
import { Scanner } from '@yudiel/react-qr-scanner'; // Componente para escanear códigos QR
import { useNavigate } from 'react-router-dom'; // Hook para navegar entre rutas
import useSistemaTrack from '../../hooks/sistemaTrack/useSistemaTrack'; // Hook personalizado para el seguimiento del sistema
// Definimos el componente ModalQR
const ModalQR = ({avsioErrorCodigoQR}) => {
  const navigate = useNavigate(); // Inicializamos el hook useNavigate
  const {setQRActivate} = useSistemaTrack(); // Obtenemos la función setQRActivate del hook useSistemaTrack

  // Función que se ejecuta cuando se obtiene un resultado del escaneo del código QR
  const handleResult = (text, result) => {
    const url = new URL(text); // Creamos un objeto URL a partir del texto obtenido
    const ruta = url.pathname // Obtenemos la ruta de la URL

    // Si la ruta no comienza con '/mapa/ficha-arbol/', mostramos un aviso de error y terminamos la ejecución de la función
    if (!ruta.startsWith('/mapa/ficha-arbol/')) {
      avsioErrorCodigoQR();
      return;
    }
    setQRActivate(true); // Activamos el seguimiento del QR
    // Scanner.stop(); // Detenemos el escaneo del QR
    navigate(ruta); // Navegamos a la ruta obtenida
    return;
  };

  // Función que se ejecuta cuando ocurre un error en el escaneo del código QR
  const handleError = (error) => {
    console.error(error?.message); // Mostramos el mensaje de error en la consola
  };

  // Retornamos el JSX del componente
  return (
    <>
      <dialog id="my_modal_3" className="modal">
        <div className="modal-box  bg-white">
          <form method="dialog">
            <button className="btn btn-sm btn-circle btn-ghost absolute right-2 top-2">✕</button>
          </form>
          <div className="flex flex-col items-center justify-center">
            <Scanner
              onResult={handleResult} // Función que se ejecuta cuando se obtiene un resultado
              onError={handleError} // Función que se ejecuta cuando ocurre un error
              styles={{
                container: { width: '90%', height: '90%', borderRadius: '20px'}, // Estilos del contenedor del escáner
                video: { width: '100%', height: '100%' } // Estilos del video del escáner
              }}
              components={{
                audio: false, // Desactivamos el audio
              }}            
              stopDecoding={true} // Detenemos la decodificación
            />
          </div>
        </div>
      </dialog>
    </>
  );
};

export default ModalQR; // Exportamos el componente