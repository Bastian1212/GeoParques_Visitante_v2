import React, { useEffect, useRef, useState } from 'react';
import { MapContainer, TileLayer, useMap  } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import 'leaflet.locatecontrol/dist/L.Control.Locate.min.css';
import 'leaflet.locatecontrol';



import Locate from "leaflet.locatecontrol";


import useArboles from '../../hooks/arboles/useArboles';


export default function LocateControl(props) {

  const {filterArbolesByTrack} = useArboles();

  const {setTrackerActive , trackerActive   } = props;   


const onLocationUpdate = (event) => {
    // Aquí tu lógica personalizada
    setTrackerActive(true);
    // console.log("Nueva ubicación:", event.latlng);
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
     
      lc.remove();
    };
  }, [map]);  // Dependencias del efecto
  
  return null;

}
