import React, { useEffect, useRef } from 'react';
import { MapContainer, TileLayer, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import 'leaflet.locatecontrol/dist/L.Control.Locate.min.css';
import MarkersInfoCards from '../Marcadores/MarkersInfoCards';

import MarkersArboles from '../Marcadores/MarkersArboles';
import 'leaflet.locatecontrol';
const MapaPrincipal = ({ openModal, data, seleccionados, seleccionadosSenderos, toggleDrawer }) => {
    const center = [-39.804092305408524, -73.25013058088139]; // Coordenadas iniciales del centro del mapa

    const handleMarkerClick = (markerInfo, markerType) => {
      openModal(markerInfo, markerType);
    }

    const LocateControlWrapper = () => {
      const map = useMap();

      useEffect(() => {

        if (!map) return;
        const locateControl = L.control.locate({
          position: 'topright',
          strings: {
            title: "Mostrar mi ubicación"
          },
          // Otras opciones que quieras configurar...
        }).addTo(map);

        return () => {

          locateControl.remove();
        };
      }, [map]);

      
    };

    return (
      <div style={{ height: '100vh', width: '100%', position: 'relative' }}>
        <MapContainer center={center} zoom={18} style={{ height: '100%', width: '100%' }} scrollWheelZoom={true}>
          <TileLayer
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          />
          <MarkersInfoCards onMarkerClick={handleMarkerClick} />
          <MarkersArboles/>

          <LocateControlWrapper />

          <div className="button-container">
            <button 
              className="bg-blue-500 text-white px-2 py-1 rounded"
              onClick={toggleDrawer}
            >
              -
            </button>
          </div>
        </MapContainer>
      </div>
    );
};

export default MapaPrincipal;
