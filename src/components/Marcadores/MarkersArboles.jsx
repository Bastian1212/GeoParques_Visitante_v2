import React , {useState} from 'react'
import { Marker } from 'react-leaflet'
import useArboles from '../../hooks/Arboles/useArboles'
import TreeIcon from '../Iconos/TreeIcon'
const MarkersArboles = () => {
 
    const {treesData } = useArboles();
    
   
      const markers = treesData.map((info) =>(
        
        <Marker  key={info._id} position={{lat: info.geometry.coordinates[1], lng : info.geometry.coordinates[0]}} icon={TreeIcon}>
            {/* <CardPopup data={info} showButtons={showButtons}/> */}
        </Marker>
    ));
    return (
        <>{markers}</>
    )
}

export default MarkersArboles