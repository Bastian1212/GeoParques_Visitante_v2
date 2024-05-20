import { useState,  useEffect ,createContext } from "react";
import clientAxios from "../../config/ClienteAxios";
import L from 'leaflet';
const ArbolesContext = createContext();

const ArbolesProvider = ({ children }) => {
    // Estados básicos
    const [treesData, setTreesData] = useState([]);



    const [treeDataTracker, setTreeDataTracker] = useState([]);
   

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
        
    }
    
// Se importa la biblioteca leaflet para utilizar sus funciones.


// Esta función filtra los árboles en base a su proximidad a la ubicación del usuario.
const filterArbolesByTrack = (latVisintante, lngVisitante) => {
    // Se crea un objeto LatLng con la latitud y longitud del visitante.
    const userLocation = L.latLng(latVisintante, lngVisitante);
    
    // Se filtran los datos de los árboles. Solo se mantienen los árboles que están a 50 metros o menos del visitante.
    const datafilter = treesData.filter(tree => {
        // Para cada árbol, se crea un objeto LatLng con la latitud y longitud del árbol.
        let marcadorPosicion = L.latLng(tree.geometry.coordinates[1], tree.geometry.coordinates[0]);
        
        // Se calcula la distancia entre la ubicación del visitante y la del árbol.
        // Si la distancia es menor o igual a 50 metros, el árbol se mantiene en el array.
        return userLocation.distanceTo(marcadorPosicion) <= 50;
    })
    
    // Se actualiza el estado con los árboles filtrados.
    setTreeDataTracker(datafilter);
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
