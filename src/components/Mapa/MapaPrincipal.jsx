import React, { useEffect, useRef, useState } from 'react';
import { MapContainer, TileLayer, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import 'leaflet.locatecontrol/dist/L.Control.Locate.min.css';
import 'leaflet.locatecontrol';

import DetalleCantidadArbol from './DetalleCantidadArbol';
import Locate from "leaflet.locatecontrol";

import LocateControl from './LocateControl';

import MarkersInfoCards from '../Marcadores/MarkersInfoCards';

import MarkersArboles from '../Marcadores/MarkersArboles';
import MarkersTotemCards from '../Marcadores/MarkersTotemCards';
import MarkersViewpointCards from '../Marcadores/MarkersViewpointCards';
import useConfiguracion from '../../hooks/configuracion/useConfiguracion';
import useArboles from '../../hooks/Arboles/useArboles';



// const LocateControl = () => {
//   const map = useMap();

//   useEffect(() => {
//     if (!map) return;

//     const locateControl = L.control.locate({
//       position: 'topright',
//       strings: {
//         title: "Mostrar mi ubicación"
//       },
//       // Otras configuraciones...
//     });

    

//     locateControl.addTo(map);

//     locateControl.start();

//     return () => {
//       locateControl.stop();
//       map.removeControl(locateControl);
//     };
//   }, [map]);

//   return null;
// };






const MapaPrincipal = ({ openModal, data, seleccionados, seleccionadosSenderos, toggleDrawer, opciones  }) => {
    const center = [-39.804092305408524, -73.25013058088139]; // Coordenadas iniciales del centro del mapa

    const  {opcionArbolesFiltroFicha , setOpcionArbolesFiltroFicha, activateGeoProximidad,  trackerActive, setTrackerActive } = useConfiguracion();
    const {setdataTreeFiltroArbol , getTreedataTracker , setTreeDataTracker, treeDataTracker, treesData , filterArbolesByTrack} = useArboles();
    const handleMarkerClick = (markerInfo, markerType) => {
      openModal(markerInfo, markerType);
    }
    const [geoHabilitado, setGeoHabilitado] = useState(false);
    const [isLocating, setIsLocating] = useState(true );

   //------------------------------------------------------------------------ 
   function LocateControl2() {


      // const {setTrackerActive , trackerActive ,  filterArbolesByTrack  } = props;   
    
    
    const onLocationUpdate = (event) => {
        // Aquí tu lógica personalizada
        setTrackerActive(true);
        console.log("Nueva ubicación:", event.latlng);
        filterArbolesByTrack(event.latlng.lat , event.latlng.lng)
        // Puedes acceder a la nueva ubicación usando event.latlng
      };
      
    
    
      const  map  = useMap();
    
      useEffect(() => {
        const locateOptions = {
          position: 'topright',
          maxZoom: 19,
          strings: {
            title: 'Mostrar mi ubicación'
          },
          watch: true,  // Continúa rastreando la ubicación
          showPopup: false,
          onActivate: () => {}  // Callback antes de empezar la localización
        };
      
        const lc = new Locate(locateOptions);
        lc.addTo(map);
      
        // Escuchar eventos de actualización de ubicación
        map.on('locationfound', onLocationUpdate);
      
        return () => {
          // Limpiar el control y los manejadores de eventos al desmontar
          map.stopLocate();
          map.off('locationfound', onLocationUpdate);
        //   lc.remove();
       

        
        };
      }, [map]);  // Dependencias del efecto
      
      return null;
      
    }
    
    //------------------------------------------------------------------------
  const clickRef = () => {
      setdataTreeFiltroArbol([])
      setOpcionArbolesFiltroFicha(false)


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
      
     
      



      // Función que se ejecuta cada vez que se obtiene la posición del usuario
      const onLocationFound = (e) => {
        // console.log("Posición actual: ", e.latlng.lat, e.latlng.lng);

        // Actualiza la posición del usuario en el mapa (centra el mapa en la posición del usuario)
        map.setView(e.latlng, map.getZoom());
        setTrackerActive(true);
        filterArbolesByTrack(e.latlng.lat, e.latlng.lng, treesData);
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
    }, [isLocating , map]); // Se ejecuta solo cuando el mapa cambia

    return null;
  };

 //-39.80544970742226, -73.24554891303156
 //-39.802016017678135, -73.25504707811797

 const bounds = [
  [-39.81034194989289, -73.23184827879575], // Punto suroeste
  [-39.793395111368476, -73.27322047657253], // Punto noreste
  ];

    return (
      <div style={{ height: '100vh', width: '100%', position: 'relative' }}>
        <MapContainer key="unique_map_key"  maxBounds={bounds}    center={center} zoom={18} style={{ height: '100%', width: '100%' }} scrollWheelZoom={true}>
         
          <TileLayer
              url="https://api.mapbox.com/styles/v1/{id}/tiles/{z}/{x}/{y}?access_token={accessToken}"
              attribution='Map data &copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors, Imagery © <a href="https://www.mapbox.com/">Mapbox</a>'
              maxZoom={18}
              minZoom={16} 
              id="mapbox/streets-v12" // Asegúrate de cambiar esto por el ID de tu estilo oscuro en Mapbox
              tileSize={512}
              zoomOffset={-1}
              accessToken="pk.eyJ1IjoiYmFzdGlhbjEyMTIiLCJhIjoiY2x1MnphNXc1MHBwdzJsdGdqNGQ4OGN5byJ9.ITbzAjzDNO-bWIfyriY2Pw" // Asegúrate de reemplazar esto con tu token de acceso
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

          {activateGeoProximidad ? <LocateControlWrapper /> : null } 
          {/* <LocateControlWrapper /> */}
        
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
          {/* <LocateControl trackerActive={trackerActive}  setTrackerActive={setTrackerActive}   /> */}
          {/* <LocateControl2/>  */}

        </MapContainer>
      </div>
    );
};



export default MapaPrincipal ;