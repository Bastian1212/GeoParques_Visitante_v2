import React, { useState } from 'react';
import QrScanner from 'react-qr-scanner';
import { useNavigate } from 'react-router-dom';
import 'react-toastify/dist/ReactToastify.css';
import { configToast } from '../../helpers/ConfigToast';
import { ToastContainer, toast } from 'react-toastify';
import useSistemaTrack from '../../hooks/sistemaTrack/useSistemaTrack';

const QrScan = ({avsioErrorCodigoQR}) => {
        const navigate = useNavigate();
        const [qrCode, setQrCode] = useState('');
        const {setQRActivate} = useSistemaTrack();
        const handleScan = (result) => {
            if (result) {
              setQrCode(result.text); // Asumiendo que 'text' es la propiedad que contiene la cadena del código QR
               //http://localhost:5005/mapa/ficha-arbol/64ecbf2caf059ee883b59c2e
               const url = new URL(result.text);
               const ruta = url.pathname
               if (!ruta.startsWith('/mapa/ficha-arbol/')) {
                avsioErrorCodigoQR();
                return;
              }
              setQRActivate(true);
               
               navigate(ruta);
            }
        };
      
        const handleError = (error) => {
          console.error(error);
        };

        
        
      
        return (
            <div className="flex flex-col items-center justify-center">
                <QrScanner
                    delay={300}
                    style={{ height: 240, width: 320 }}
                    onError={handleError}
                    onScan={handleScan}
                    className="rounded-lg border border-gray-200 shadow-lg"
                />
                {/* <p className="mt-4 text-lg text-gray-600">Link: {qrCode}</p> */}
                
            </div>

        );
      };
      

export default QrScan;
