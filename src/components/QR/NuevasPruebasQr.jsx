import { useEffect, useRef, useState } from 'react';
import { Html5Qrcode } from 'html5-qrcode';

const NuevasPruebasQr = () => {
  const scannerRef = useRef(null);
  const [qrCode, setQrCode] = useState("");
  const [isScanning, setIsScanning] = useState(false);

  useEffect(() => {
    let scanner;

    const startScanner = () => {
      scanner = new Html5Qrcode(scannerRef.current.id, {
          fps: 10,
          qrbox: 250
      });

      scanner.start(
        { facingMode: "environment" },
        (decodedText, decodedResult) => {
            console.log("DESDE ACA" , decodedText);
          setQrCode(decodedText);
          setIsScanning(false); // Esto ahora cambiará isScanning a false.
        },
        (errorMessage) => {
          console.log(errorMessage);
        }
      );
      setIsScanning(true); // Inicia el escaneo.
    };

    // Inicia el escáner solo si isScanning es true.
    if (!isScanning) {
      startScanner();
    }

    // Detiene el escáner cuando se desmonta el componente.
    return () => {
      if (scanner) {
        scanner.stop();
      }
    };
  }, []); // Quita isScanning de las dependencias.

  // Efecto para manejar el estado de isScanning.
  useEffect(() => {
    if (!isScanning && qrCode) {
      // Aquí manejarías el QR code, por ejemplo parando el scanner si no se ha detenido aún.
    }
  }, [isScanning, qrCode]); // Observa los cambios en isScanning y qrCode.

  return (
    <div id="reader" ref={scannerRef} style={{ width: '500px', height: '500px' }}></div>
  );
};

export default NuevasPruebasQr;
