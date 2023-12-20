import React , {useState} from 'react'
import { Marker } from 'react-leaflet'
import useArboles from '../../hooks/Arboles/useArboles'
import useConfiguracion from '../../hooks/configuracion/useConfiguracion'
import useFichaArbol from '../../hooks/useFichaArboles/useFichaArbol'
import TreeIcon from '../Iconos/TreeIcon'
import { info } from 'autoprefixer'
const MarkersArboles = ({onMarkerClick}) => {
 
    const {treesData, dataTreeFiltroArbol , treeDataTracker, trackerActive  } = useArboles();
    const {opcionArbolesFiltroFicha} = useConfiguracion();
    const {getFichaArbolById} = useFichaArbol();
    
    const handleMarkerClick = (markerInfo, markerType, idTreeCard) =>   {
        console.log(idTreeCard)
        getFichaArbolById(idTreeCard).then(( info ) => {
            onMarkerClick(info, markerType);
        })
        

      }
    const data = opcionArbolesFiltroFicha ? dataTreeFiltroArbol : treesData;
    // const data =  trackerActive ? treeDataTracker : treesData;
    const markers = data.map((info) =>(
        
        <Marker  
            eventHandlers={{ click: () => handleMarkerClick(info, "TreeCard", info.treeCard)}}
            key={info._id} 
            position={{lat: info.geometry.coordinates[1], lng : info.geometry.coordinates[0]}} 
            icon={TreeIcon}>
            
        </Marker>
    ));
    return (
        <>{markers}</>
    )
}

export default MarkersArboles