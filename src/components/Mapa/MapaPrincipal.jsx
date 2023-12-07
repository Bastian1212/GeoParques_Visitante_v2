import React, { useEffect, useRef } from 'react';
import { MapContainer, TileLayer, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import 'leaflet.locatecontrol/dist/L.Control.Locate.min.css';
import MarkersInfoCards from '../Marcadores/MarkersInfoCards';

import MarkersArboles from '../Marcadores/MarkersArboles';
import MarkersTotemCards from '../Marcadores/MarkersTotemCards';
import MarkersViewpointCards from '../Marcadores/MarkersViewpointCards';
import useConfiguracion from '../../hooks/configuracion/useConfiguracion';
import useArboles from '../../hooks/Arboles/useArboles';
import 'leaflet.locatecontrol';
const MapaPrincipal = ({ openModal, data, seleccionados, seleccionadosSenderos, toggleDrawer, opciones  }) => {
    const center = [-39.804092305408524, -73.25013058088139]; // Coordenadas iniciales del centro del mapa

    const  {opcionArbolesFiltroFicha , setOpcionArbolesFiltroFicha} = useConfiguracion();
    const {setdataTreeFiltroArbol} = useArboles();
    const handleMarkerClick = (markerInfo, markerType) => {
      openModal(markerInfo, markerType);
    }

    // const LocateControlWrapper = () => {
    //   const map = useMap();

    //   useEffect(() => {

    //     if (!map) return;
    //     const locateControl = L.control.locate({
    //       position: 'topright',
    //       strings: {
    //         title: "Mostrar mi ubicación"
    //       },
    //       // Otras opciones que quieras configurar...
    //     }).addTo(map);

    //     return () => {

    //       locateControl.remove();
    //     };
    //   }, [map]);

      
    // };

    const clickRef = () => {
      setdataTreeFiltroArbol([])
      setOpcionArbolesFiltroFicha(false)


    }

    return (
      <div style={{ height: '100vh', width: '100%', position: 'relative' }}>
        <MapContainer center={center} zoom={18} style={{ height: '100%', width: '100%' }} scrollWheelZoom={true}>
          <TileLayer
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          />
          {/* <MarkersInfoCards onMarkerClick={handleMarkerClick} />
          <MarkersArboles  onMarkerClick={handleMarkerClick} /> */}

          {opciones.find(opcion => opcion.texto === 'Ficha informativa' && opcion.seleccionada) && <MarkersInfoCards onMarkerClick={handleMarkerClick} />}
          {opciones.find(opcion => opcion.texto === 'Totem' && opcion.seleccionada) && <MarkersTotemCards onMarkerClick={handleMarkerClick} />}
          {opciones.find(opcion => opcion.texto === 'Miradores' && opcion.seleccionada) && <MarkersViewpointCards onMarkerClick={handleMarkerClick} />}
          {opcionArbolesFiltroFicha ? (
            
            opciones.find(opcion => opcion.texto === 'Arboles' && opcion.seleccionada) && <MarkersArboles  onMarkerClick={handleMarkerClick} /> 
          ) : (
            <>
              {opciones.find(opcion => opcion.texto === 'Arboles' && opcion.seleccionada) && <MarkersArboles  onMarkerClick={handleMarkerClick} /> }
              
            </>
          )}
          <div className="button-container">
            <button 
              className="bg-green-500 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline hover:bg-green-600 mr-2"
              onClick={toggleDrawer}
            >
              <i class='bx bx-xs bx-filter-alt' ></i>
            </button>

            {opcionArbolesFiltroFicha && (
              <button 
                className="bg-green-500 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline hover:bg-green-600"
                onClick={ () => clickRef()}
              >
                <i class='bx  bx-xs bx-map-pin'></i>
              </button>
            )}
          </div>
        </MapContainer>
      </div>
    );
};

export default MapaPrincipal;