import React, { useState, useEffect } from 'react';
import { Marker } from 'react-leaflet'
import BlueIcon from '../Iconos/BlueIcon'
import useViewpoint from '../../hooks/viewpoint/useViewpoint';
import CardPopupViewpoint from '../addViewpoint/CardPopupViewpoint';
const MarkersViewpointCards = ({onMarkerClick}) => {

  const handleMarkerClick = (markerInfo, markerType) =>   {
    onMarkerClick(markerInfo, markerType);
  }

  const {viewpointData} = useViewpoint();


  // Markers contiene todos marcadores posibles que se puedan crear con Info.
  const Markers = viewpointData.map((info) => (
    
    <Marker
      // eventHandlers={{ click: () => handleMarkerClick(info, "ViewpointCard") }}
      key={info._id}  // ID del marcador
      position={{ lat: info.geometry.coordinates[1], lng: info.geometry.coordinates[0] }} // Posición del marcador en el mapa
      icon={BlueIcon}  // Icono utilizado.
    >
      <CardPopupViewpoint data={info}/>


    </Marker>
  ));

  return (

    <>{Markers}</>
  );
}

export default MarkersViewpointCards