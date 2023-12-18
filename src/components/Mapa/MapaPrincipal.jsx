import React, { useEffect, useRef, useState } from 'react';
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
    const {setdataTreeFiltroArbol , getTreedataTracker , setTreeDataTracker, treeDataTracker, treesData } = useArboles();
    const handleMarkerClick = (markerInfo, markerType) => {
      openModal(markerInfo, markerType);
    }


   


const LocateControlWrapper = () => {
    const map = useMap();
    const locateControlRef = useRef(null);
    
    
    useEffect(() => {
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
      



      // Función que se ejecuta cada vez que se obtiene la posición del usuario
      const onLocationFound = (e) => {
        // console.log("Posición actual: ", e.latlng.lat, e.latlng.lng);

        // Actualiza la posición del usuario en el mapa (centra el mapa en la posición del usuario)
        map.setView(e.latlng, map.getZoom());
        filterArbolesByTrack(e.latlng.lat, e.latlng.lng);
      };

      // Agrega el manejador de eventos al mapa
      map.on('locationfound', onLocationFound);

      // Inicia un intervalo para obtener la posición del usuario cada 5 segundos
      const intervalId = setInterval(() => {
        map.locate();
      }, 3000);

      return () => {
        if (locateControlRef.current) {
          // Oculta el control de localización en lugar de desmontarlo
          locateControlRef.current._container.style.display = 'none';
        }

        // Elimina el manejador de eventos del mapa
        map.off('locationfound', onLocationFound);

        // Limpia el intervalo
        clearInterval(intervalId);
      };
    }, [map]); // Se ejecuta solo cuando el mapa cambia

    return null;
  };


// const LocateControl = () => {
//   const map = useMap();

//   useEffect(() => {
//     L.control.locate(
//       {
//         onActivate: () => {}
//       }
//     ).addTo(map);
//   }, [map]);


//   return null;
// };


  const clickRef = () => {
      setdataTreeFiltroArbol([])
      setOpcionArbolesFiltroFicha(false)


  }

  const filterArbolesByTrack = (latVisintante, lngVisitante) => {
    
    const userLocation = L.latLng(latVisintante, lngVisitante);
    console.log(userLocation)
    const datafilter = treesData.filter(tree => {
      let marcadorPosicion = L.latLng(tree.geometry.coordinates[1], tree.geometry.coordinates[0]);
      return userLocation.distanceTo(marcadorPosicion) <= 100;
    })
    setTreeDataTracker(
      datafilter
    )

    


  
  }

  

    return (
      <div style={{ height: '100vh', width: '100%', position: 'relative' }}>
        <MapContainer key="unique_map_key" center={center} zoom={18} style={{ height: '100%', width: '100%' }} scrollWheelZoom={true}>
         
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
          <LocateControlWrapper />
        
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
          {/* <LocateControl /> */}
        </MapContainer>
      </div>
    );
};



export default MapaPrincipal ;