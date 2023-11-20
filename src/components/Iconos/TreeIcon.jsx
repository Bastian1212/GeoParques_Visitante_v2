import React from 'react';
import { Icon } from 'leaflet';
import iconUrl from "../../assets/g1.png"

const TreeIcon = new Icon({
    iconUrl: iconUrl,
    iconSize: [50, 50], // Tamaño del icono en píxeles [width, height]
    iconAnchor: [25, 20], // Punto de anclaje del icono en píxeles [x, y]
  });
  
  export default TreeIcon;