import React, { useState } from 'react';
import QrScanner from 'react-qr-scanner';
import { useNavigate } from 'react-router-dom';


const QrScan = () => {
        const navigate = useNavigate();
        const [qrCode, setQrCode] = useState('');
      
        const handleScan = (result) => {
            if (result) {
              setQrCode(result.text); // Asumiendo que 'text' es la propiedad que contiene la cadena del código QR
            //   navigate('/mapa');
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
                <p className="mt-4 text-lg text-gray-600">Link: {qrCode}</p>
            </div>
        );
      };
      

export default QrScan;
