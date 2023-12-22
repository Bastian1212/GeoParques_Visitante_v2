import React, { useState, useEffect } from 'react';
import { Marker } from 'react-leaflet'

import YellowIcon from '../Iconos/YellowIcon'
import useTotem from '../../hooks/totem/useTotem'

import useSistemaTrack from '../../hooks/sistemaTrack/useSistemaTrack';

const MarkersTotemCards = ({onMarkerClick}) => {
  const {postTackProximidadMapa} = useSistemaTrack();
  const handleMarkerClick = (markerInfo, markerType) =>   {
    onMarkerClick(markerInfo, markerType);
    postTackProximidadMapa("Totem",markerInfo);
  }

  const {totemData} = useTotem();

  

  // Markers contiene todos marcadores posibles que se puedan crear con Info.
  const Markers = totemData.map((info) => (

    <Marker
    // eventHandlers={{ click: () => handleMarkerClick(info, "TotemCard")}}
      key={info._id}  // ID del marcador
      position={{ lat: info.geometry.coordinates[1], lng: info.geometry.coordinates[0] }} // Posición del marcador en el mapa
      icon={YellowIcon}  // Icono utilizado.
    >

    </Marker>
  ));

  return (
    <>{Markers}</>
  );
}

export default MarkersTotemCards