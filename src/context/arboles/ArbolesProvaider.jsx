import { useState,  useEffect ,createContext } from "react";
import clientAxios from "../../config/ClienteAxios";
import L from 'leaflet';
const ArbolesContext = createContext();

const ArbolesProvider = ({ children }) => {
    // Estados básicos
    const [treesData, setTreesData] = useState([]);



    const [treeDataTracker, setTreeDataTracker] = useState([]);
    const [trackerActive, setTrackerActive] = useState(false);

    const [editTree, setEditTree] = useState(false);
    const [dataTreeFiltroArbol, setdataTreeFiltroArbol] = useState([]);
    // Aquí podrías agregar más estados y lógica


    

    useEffect(() => {
        getTree();
        
        const intervalId = setInterval(getTree, 15000);

        return () => clearInterval(intervalId);
    }, [])


    const getTree = async () => {
        
        try {
            
            const {data} = await clientAxios("/arboles-habilitados")
            setTreesData(data.data)
            
        } catch (error) {
            console.log(error)
        }

    }

    const getTreeByFilterFicha = async (id) => {
        try {
            const {data} = await clientAxios(`/arboles-filter-ficha/${id}`)
            setdataTreeFiltroArbol(data.data)
            return (data.data)
        } catch (error) {
            console.log(error)
        }
    }


    const  getTreedataTracker = async () => {
        setTreeDataTracker(treesData);
        setTrackerActive(true);
        console.log(trackerActive)
    }

    const filterArbolesByTrack = (latVisintante, lngVisitante) => {

    
    
        const userLocation = L.latLng(latVisintante, lngVisitante);
        console.log(latVisintante, lngVisitante)
        console.log(treesData)
        const datafilter = treesData.filter(tree => {
          let marcadorPosicion = L.latLng(tree.geometry.coordinates[1], tree.geometry.coordinates[0]);
          
          return userLocation.distanceTo(marcadorPosicion) <= 100;
        })
        console.log(datafilter)
        setTreeDataTracker(
          datafilter
        )
    
        
    
    
      
      }
    
    

    return (
        <ArbolesContext.Provider
            value={{
                treesData,
                setTreesData,
                editTree,
                setEditTree,
                dataTreeFiltroArbol,               
                getTreeByFilterFicha,
                setdataTreeFiltroArbol,
                getTreedataTracker,
                treeDataTracker,
                trackerActive,
                setTrackerActive,
                setTreeDataTracker,
                filterArbolesByTrack

                // Aquí podrías pasar más estados y funciones como parte del contexto
            }}
        >
            {children}
        </ArbolesContext.Provider>
    );
};

export { ArbolesProvider };
export default ArbolesContext;
