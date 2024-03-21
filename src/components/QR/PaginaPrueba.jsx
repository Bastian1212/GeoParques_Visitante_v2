import React from 'react'
import NuevasPruebasQr from './NuevasPruebasQr'
const PaginaPrueba = () => {

    const handleScan = (decodedText) => {
        console.log('Código QR escaneado:', decodedText);
        // Aquí puedes manejar el texto decodificado del código QR
      };
  return (
    <div>
      <h1>NuevasPruebasQr</h1>
      <NuevasPruebasQr onScan={handleScan} />
    </div>
  )
}

export default PaginaPrueba