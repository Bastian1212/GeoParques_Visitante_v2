import React, { useState } from 'react';
import useEventos from '../../hooks/eventos/useEventos';
import { formateoFecha } from '../../helpers/utilidades';

const Eventos = () => {
  const { eventosData } = useEventos();
  const [numEventosMostrados, setNumEventosMostrados] = useState(3);

  return (
    <section className="text-gray-600 body-font">
      <div className="container px-5 py-24 mx-auto">
        <div className="flex flex-wrap -mx-4 -my-8">
          {eventosData.slice(0, numEventosMostrados).map((evento) => {
            const { month, day } = formateoFecha(evento.fechaHoraEvento.fechaInicio);
            return (
              <div className="py-8 px-4 lg:w-1/3">
                <div className="h-full flex items-start">
                  <div className="w-12 flex-shrink-0 flex flex-col text-center leading-none">
                    <span className="text-gray-500 pb-2 mb-2 border-b-2 border-gray-200">{month}</span>
                    <span className="font-medium text-lg text-gray-800 title-font leading-none">{day}</span>
                  </div>
                  <div className="flex-grow pl-6">
                    <h2 className="tracking-widest text-xs title-font font-medium text-green-500 mb-1">EVENTO</h2>
                    <h1 className="title-font text-xl font-medium text-gray-900 mb-3">{evento.nombreEvento}</h1>
                    <p className="leading-relaxed mb-5">{evento.descripcion}</p>
                    <a className="inline-flex items-center">
                      <span className="flex-grow flex flex-col pl-4">
                        <span className="title-font font-medium text-gray-900">{evento.personaCreadorEvento}</span>
                      </span>
                    </a>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
        <div className="mt-10 flex justify-center space-x-4">
          {numEventosMostrados > 3 && (
            <button 
              className=" font-bold py-2 px-4 rounded"
              onClick={() => setNumEventosMostrados(numEventosMostrados - 3)}
            >
              Mostrar menos eventos
            </button>
          )}
          {eventosData.length > numEventosMostrados && (
            <button 
              className="font-bold py-2 px-4 rounded"
              onClick={() => setNumEventosMostrados(numEventosMostrados + 3)}
            >
              Mostrar más eventos
            </button>
          )}
        </div>
      </div>
    </section>
  );
};

export default Eventos;