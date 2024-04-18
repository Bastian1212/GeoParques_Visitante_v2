import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { MapContainer, TileLayer, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import 'leaflet.locatecontrol/dist/L.Control.Locate.min.css';
import 'leaflet.locatecontrol';


import DetalleCantidadArbol from './DetalleCantidadArbol';
import Locate from "leaflet.locatecontrol";

import MarkersInfoCards from '../Marcadores/MarkersInfoCards';

import MarkersArboles from '../Marcadores/MarkersArboles';
import MarkersTotemCards from '../Marcadores/MarkersTotemCards';
import MarkersViewpointCards from '../Marcadores/MarkersViewpointCards';
import useConfiguracion from '../../hooks/configuracion/useConfiguracion';
import useArboles from '../../hooks/arboles/useArboles';
import { use } from 'i18next';


const MapaPrincipal = ({ openModal, data, seleccionados, seleccionadosSenderos, toggleDrawer, opciones  }) => {
  const center = [-39.804092305408524, -73.25013058088139]; // Coordenadas iniciales del centro del mapa
  const bounds = [
    [-39.81034194989289, -73.23184827879575], // Punto suroeste
    [-39.793395111368476, -73.27322047657253], // Punto noreste
  ];

  const  {opcionArbolesFiltroFicha ,  opcionesFiltroVistaEspecies ,setOpcionesFiltroVistaEspecies, setOpcionArbolesFiltroFicha, activateGeoProximidad,  trackerActive, setTrackerActive } = useConfiguracion();
    const {setdataTreeFiltroArbol , getTreedataTracker , setTreeDataTracker, treeDataTracker, treesData , filterArbolesByTrack} = useArboles();
    const handleMarkerClick = (markerInfo, markerType) => {
      openModal(markerInfo, markerType);
    }
    const [geoHabilitado, setGeoHabilitado] = useState(false);
    const [isLocating, setIsLocating] = useState(true );

    const clickRef = () => {
      setdataTreeFiltroArbol([])
      setOpcionArbolesFiltroFicha(false)
      setOpcionesFiltroVistaEspecies(false)


  }



  const LocateControlWrapper = () => {
    const map = useMap();
    const locateControlRef = useRef(null);
    
    useEffect(() => {
      
      if (!isLocating) return;
      locateControlRef.current = L.control.locate({
        position: 'topright',
        strings: {
          title: "Mostrar mi ubicación"
        },
        watch: false,  // Cambia esto a false
        setView: true,
        showPopup: false, 
        // Otras opciones que quieras configurar...
      }).addTo(map);
      // Inicia un intervalo para obtener la posición del usuario cada 5 segundos
      const intervalId = setInterval(() => {
        map.locate();
      }, 3000);

      return () => {
        if (locateControlRef.current) {
          // Oculta el control de localización en lugar de desmontarlo
          locateControlRef.current._container.style.display = 'none';
          
          //locateControlRef.current.stop();
          
        
          



        }

        // Elimina el manejador de eventos del mapa


        // Limpia el intervalo
        clearInterval(intervalId);
      };
    }, [isLocating , map]); // Se ejecuta solo cuando el mapa cambia

    return null;
  };


//   const LocateControl = () => {
//     const locateOptions = {
//       position: 'topright',
//       maxZoom: 19,
//       strings: {
//         title: 'Mostrar mi ubicación'
//       },
//       watch: true
      
//       , // Continúa rastreando la ubicación
//       showPopup: false,
//       onActivate: () => {}  // Callback antes de empezar la localización
//     };
//     const map = useMap();
    
//     useEffect(() => {
//       let lc;

//       if (map) {
//           lc = L.control.locate(locateOptions);
//           lc.addTo(map);
//       }
//         // // Escuchar el evento 'locationfound' para obtener la ubicación actual
        
//         return () => {
//             // Limpiar en desmo ntaje
            
//             // map.off('locationfound', onLocationUpdate);
//             map.stopLocate();
//             lc.remove();
//         };
//     }, [map]); // Array de dependencias con 'map' para que el efecto se ejecute solo cuando 'map' cambie
//     return null;
// };

const useUserLocation = (callback, interval = 3000) => {
  useEffect(() => {
      const intervalId = setInterval(() => {
          navigator.geolocation.getCurrentPosition((position) => {
              const { latitude, longitude } = position.coords;
              callback([latitude, longitude]);
          });
      }, interval); // Actualizar la ubicación cada 3 segundos

      return () => {
          clearInterval(intervalId); // Limpiar el intervalo cuando se desmonta el componente
      };
  }, [callback, interval]);
};

// Uso de la función en tu componente
const GeoPosicion = () => {
  useUserLocation((location) => {
      setTrackerActive(true);
   
      filterArbolesByTrack(location[0], location[1]);
  });

};









  // maxBounds={bounds}
  return (
      <div style={{ height: '100vh', width: '100%' }}>
          <MapContainer key="map"  center={center} zoom={17} style={{ height: '100%', width: '100%' }} scrollWheelZoom={true}>
              <TileLayer
                  url="https://api.mapbox.com/styles/v1/{id}/tiles/{z}/{x}/{y}?access_token={accessToken}"
                  attribution='Map data &copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors, Imagery © <a href="https://www.mapbox.com/">Mapbox</a>'
                  maxZoom={18}
                  minZoom={16} 
                  id="mapbox/streets-v12" // Asegúrate de cambiar esto por el ID de tu estilo oscuro en Mapbox
                  tileSize={512}
                  zoomOffset={-1}
                  accessToken="pk.eyJ1IjoiYmFzdGlhbjEyMTIiLCJhIjoiY2x1MnphNXc1MHBwdzJsdGdqNGQ4OGN5byJ9.ITbzAjzDNO-bWIfyriY2Pw" // 
              />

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
              {activateGeoProximidad ? <GeoPosicion/> : null } 
              <div className="button-container">
                <button 
                  className="bg-green-500 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline hover:bg-green-600 mr-2"
                  onClick={toggleDrawer}
                >
                  <i className='bx bx-xs bx-filter-alt' ></i>
                </button>

                {opcionesFiltroVistaEspecies && (  

                  <Link 
                  to={{
                    pathname: "/especies",
                    state: { scrollPosition: window.pageYOffset }
                  }}
                  className="bg-green-500 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline hover:bg-green-600 mr-2 flex items-center"
                  >
                  <i className='bx bx-arrow-back bx-xs  text-white'></i>

                  </Link>



                )}

                {opcionArbolesFiltroFicha && (
                  <>
                  
                                
                  <button 
                    className="bg-green-500 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline hover:bg-green-600"
                    onClick={ () => clickRef()}
                  >
                    <i className='bx  bx-xs bx-map-pin'></i>
                  </button>
                </>
                  

                  
                )}
                
              </div>
              <LocateControlWrapper />
          </MapContainer>
      </div>
  );
};

export default MapaPrincipal; 

