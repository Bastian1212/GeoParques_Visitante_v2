import { useState, createContext, useEffect } from "react";
import clientAxios from "../../config/ClienteAxios";


const FichaArbolContext = createContext();

const FichaArbolProvider = ({ children }) => {
    // Estados que podrías necesitar, ajusta según tus necesidades
    const [fichaArbolDataUnitaria, setFichaArbolDataUnitaria] = useState([]);
    const [fichaArbolData, setFichaArbolData] = useState([]);
   
    // para el modal de informacion 
    const [isModalOpenI, setIsModalOpenI] = useState(false);
    const [modalInfo, setModalInfo] = useState(null);
    const [modalType, setModalType] = useState(null);


    useEffect(() => {
        getFichaArbol();
    }, []);   



    const openModalI = (markerInfo, markerType) => {
        setIsModalOpenI(true);
        setModalInfo(markerInfo);
        setModalType(markerType);
      };
    
      const closeModalI = () => {
        setIsModalOpenI(false);
        setModalInfo(null);
        setModalType(null);
      }; 


    const getFichaArbol = async () => {
        try {
            const {data} = await clientAxios(`/fichas`)
            setFichaArbolData(data.data)
        } catch (error) {
            console.log(error)
        }
    }

    const getFichaArbolById = async  (id) => {
        try {
            const {data} = await clientAxios(`/fichas/${id}`)
            
            // console.log(data.data)
            // setFichaArbolDataUnitaria(data.data)
            
            // openModalI(data.data, "TreeCard" )
            return (data.data)

        } catch (error) {
            return error.response.data.status
            console.log(error)
        }


    }

  


    

    return (
        <FichaArbolContext.Provider value={{
          
            fichaArbolDataUnitaria,
            setFichaArbolDataUnitaria,
            getFichaArbolById,
            isModalOpenI,
            modalInfo,
            modalType,
            openModalI,
            closeModalI,
            fichaArbolData
            

        
        }}>
            {children}
        </FichaArbolContext.Provider>
    );
};

export { FichaArbolProvider };
export default FichaArbolContext;
