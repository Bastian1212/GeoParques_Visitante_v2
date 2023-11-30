import React from 'react';
import { Icon } from 'leaflet';

import iconUrl from '../../assets/y0.png'; // Ruta al archivo PNG

const YellowIcon = new Icon({
  iconUrl: iconUrl,
  iconSize: [50, 50], // Tamaño del icono en píxeles [width, height]
  iconAnchor: [25, 50], // Punto de anclaje del icono en píxeles [x, y]
});

export default YellowIcon;