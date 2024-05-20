import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { MapContainer, TileLayer, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import 'leaflet.locatecontrol/dist/L.Control.Locate.min.css';
import 'leaflet.locatecontrol';
import Locate from "leaflet.locatecontrol";
import MarkersInfoCards from '../Marcadores/MarkersInfoCards';
import MarkersArboles from '../Marcadores/MarkersArboles';
import MarkersTotemCards from '../Marcadores/MarkersTotemCards';
import MarkersViewpointCards from '../Marcadores/MarkersViewpointCards';
import useConfiguracion from '../../hooks/configuracion/useConfiguracion';
import useArboles from '../../hooks/arboles/useArboles';
import { useTranslation } from 'react-i18next';



const MapaPrincipal = ({ openModal, data, seleccionados, seleccionadosSenderos, toggleDrawer, opciones  }) => {
  const { t } = useTranslation();
  const center = [-39.804092305408524, -73.25013058088139]; // Coordenadas iniciales del centro del mapa
  const bounds = [
    [-39.81034194989289, -73.23184827879575], // Punto suroeste
    [-39.793395111368476, -73.27322047657253], // Punto noreste
  ];

  const  {opcionArbolesFiltroFicha ,  opcionesFiltroVistaEspecies ,setOpcionesFiltroVistaEspecies, setOpcionArbolesFiltroFicha, activateGeoProximidad, setActivateGeoProximidad ,trackerActive, setTrackerActive } = useConfiguracion();
  const {setdataTreeFiltroArbol , getTreedataTracker , setTreeDataTracker, treeDataTracker, treesData , filterArbolesByTrack} = useArboles();
  
  const [geoHabilitado, setGeoHabilitado] = useState(false);
  const [isLocating, setIsLocating] = useState(true );

  const handleMarkerClick = (markerInfo, markerType) => {
    openModal(markerInfo, markerType);
  }

  const clickRef = () => {
    setdataTreeFiltroArbol([])
    setOpcionArbolesFiltroFicha(false)
    setOpcionesFiltroVistaEspecies(false)
  }

 // Esta función  se utiliza para obtener la ubicación del usuario.
const useUserLocation = (callback, interval = 3000) => {
    useEffect(() => {
        // Se crea un intervalo que se ejecuta cada 3 segundos (o el intervalo proporcionado).
        const intervalId = setInterval(() => {
            // Se obtiene la posición actual del usuario.
            navigator.geolocation.getCurrentPosition((position) => {
                const { latitude, longitude } = position.coords;
                // Se pasa la posición a la función de devolución de llamada en forma de un array con la latitud y la longitud.
                callback([latitude, longitude]);
            });
        }, interval); // Actualizar la ubicación cada 3 segundos

        // Cuando el componente se desmonta, se limpia el intervalo.
        return () => {
            clearInterval(intervalId); // Limpiar el intervalo cuando se desmonta el componente
        };
    }, [callback, interval]); // Los efectos se ejecutan cuando cambian la función de devolución de llamada o el intervalo.
};

// Este Compomente se utiliza para obtener la ubicación del usuario y  filtrar los árboles por su proximidad.
const GeoProximidad = () => {
    useUserLocation((location) => {
        // Se activa el seguimiento de la ubicación del usuario.
        setTrackerActive(true);
        // Se filtran los árboles por su proximidad a la ubicación actual del usuario.
        filterArbolesByTrack(location[0], location[1]);
    });
};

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

  const textoMapa = t('textoMapa', { returnObjects: true });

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
              <LocateControlWrapper />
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
              {activateGeoProximidad ? <GeoProximidad/> : null } 
              <div className="button-container">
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
                <button 
                  className="bg-green-500 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline hover:bg-green-600 mr-2"
                  onClick={toggleDrawer}
                >
                  <i className='bx bx-xs bx-filter-alt' ></i>
                </button>
                {opcionArbolesFiltroFicha && (
                  <>
                    <button 
                      className="bg-green-500 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline hover:bg-green-600"
                      onClick={ () => clickRef()}
                    >
                      {/* <i className='bx  bx-xs bx-map-pin'></i> */}
                      <p>{textoMapa.botoRestaurar}</p>
                    </button>
                  </>
                )}
                {activateGeoProximidad  && (
                  <>
                    <button 
                      className="bg-yellow-600 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline hover:bg-yellow-700"
                      onClick={ () => {setActivateGeoProximidad(false), setTrackerActive(false)  }}
                    >
                      <i class='bx  bx-xs bx-stop-circle'></i>
                    </button>
                  </>
                )}
              </div>
             
          </MapContainer>
      </div>
  );
};

export default MapaPrincipal;