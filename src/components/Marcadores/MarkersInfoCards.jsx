import React, { useState, useEffect } from 'react';
import { Marker } from 'react-leaflet'


import RedIcon from '../Iconos/RedIcon'
import useSistemaTrack from '../../hooks/sistemaTrack/useSistemaTrack';
import useFichaInformativa from '../../hooks/fichaInformativa/useFichaInformativa';

const MarkersInfoCards = ({onMarkerClick}) => {
  const {fichaInformativaData} = useFichaInformativa();
  const {postTackProximidadMapa} = useSistemaTrack();

  const handleMarkerClick = (markerInfo, markerType) =>   {
    onMarkerClick(markerInfo, markerType);
    postTackProximidadMapa("Ficha_Informativa",markerInfo);
  }



  // Markers contiene todos marcadores posibles que se puedan crear con Info.
  const Markers = fichaInformativaData.map((info) => (

    <Marker
      eventHandlers={ {click :   () => handleMarkerClick(info, "InfoCard")}}
      info={info}
      key={info._id}  // ID del marcador
      position={{ lat: info.geometry.coordinates[1], lng: info.geometry.coordinates[0] }} // Posición del marcador en el mapa
      icon={RedIcon}  // Icono utilizado.
    >
    </Marker>
  ));

  // Retorna los marcadores, y en el caso de haber Info seleccionada, también un Fondo Gris y un Popup.
  return (
    <>{Markers}</>
  );
}

export default MarkersInfoCards