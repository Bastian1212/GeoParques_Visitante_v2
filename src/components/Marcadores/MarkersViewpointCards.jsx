import React, { useState, useEffect } from 'react';
import { Marker } from 'react-leaflet'
import BlueIcon from '../Iconos/BlueIcon'
import useMirador from '../../hooks/mirador/useMirador';
import useSistemaTrack from '../../hooks/sistemaTrack/useSistemaTrack';
const MarkersViewpointCards = ({onMarkerClick}) => {
  const {postTackProximidadMapa} = useSistemaTrack();
  const handleMarkerClick = (markerInfo, markerType) =>   {
    onMarkerClick(markerInfo, markerType);
    postTackProximidadMapa("Mirador",markerInfo);
  }

  const {viewpointData} = useMirador();


  // Markers contiene todos marcadores posibles que se puedan crear con Info.
  const Markers = viewpointData.map((info) => (
    
    <Marker
      eventHandlers={{ click: () => handleMarkerClick(info, "ViewpointCard") }}
      key={info._id}  // ID del marcador
      position={{ lat: info.geometry.coordinates[1], lng: info.geometry.coordinates[0] }} // Posición del marcador en el mapa
      icon={BlueIcon}  // Icono utilizado.
    >


    </Marker>
  ));

  return (

    <>{Markers}</>
  );
}

export default MarkersViewpointCards