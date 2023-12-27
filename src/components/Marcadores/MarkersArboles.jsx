import React , {useState} from 'react'
import { Marker } from 'react-leaflet'
import useArboles from '../../hooks/Arboles/useArboles'
import useConfiguracion from '../../hooks/configuracion/useConfiguracion'
import useFichaArbol from '../../hooks/useFichaArboles/useFichaArbol'
import useSistemaTrack from '../../hooks/sistemaTrack/useSistemaTrack'
import TreeIcon from '../Iconos/TreeIcon'
import { info } from 'autoprefixer'
const MarkersArboles = ({onMarkerClick}) => {
 
    const {treesData, dataTreeFiltroArbol , treeDataTracker, tipoDeDataMapa  } = useArboles();
    const {opcionArbolesFiltroFicha , setTrackerActive  , trackerActive , setIdArbolReporteProblema, setDataArbolReporteProblema } = useConfiguracion();
    const {postTackProximidadMapa} = useSistemaTrack();
    const {getFichaArbolById} = useFichaArbol();
    
    const handleMarkerClick = (markerInfo, markerType, idTreeCard) =>   {
    
        getFichaArbolById(idTreeCard).then(( info ) => {
            onMarkerClick(info, markerType);
        })
        postTackProximidadMapa("Ficha_Arbol",markerInfo);
        
        setDataArbolReporteProblema({
            _id : markerInfo._id,
            geometry : markerInfo.geometry
        })
        setIdArbolReporteProblema(markerInfo._id)
        
        

      }
      
    //   let data = treesData;

    //   if(tipoDeDataMapa === "data_inicial_mapa"){
    // data  = treesData;
    // }else if(tipoDeDataMapa === "data_filtrada_buscador"){
    // data = dataTreeFiltroArbol;
    // }else if(tipoDeDataMapa === "data_por_proximidad"){
    // data = treeDataTracker;
    // }        

    

    // const data = opcionArbolesFiltroFicha ? dataTreeFiltroArbol : treesData;
    // // const data =  trackerActive ? treeDataTracker : treesData;

    const data = opcionArbolesFiltroFicha ? dataTreeFiltroArbol : (trackerActive ? treeDataTracker : treesData);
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