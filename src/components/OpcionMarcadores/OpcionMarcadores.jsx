import React from 'react';

const OpcionMarcadores = ({ opcion, seleccionada, onClick }) => {
  return (
    <div className={`flex items-center p-2 cursor-pointer ${seleccionada ? 'bg-green-500' : ''}`} onClick={onClick}>
      <input type="checkbox" checked={seleccionada} readOnly className="checkbox checkbox-accent" />
      <span className={`ml-2 ${seleccionada ? 'text-white' : 'text-gray-700'}`}>{opcion}</span>
    </div>
  );
};

export default OpcionMarcadores;
