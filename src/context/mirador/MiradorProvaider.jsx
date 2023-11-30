import { useState, createContext, useEffect } from "react";
import clientAxios from "../../config/ClienteAxios";

const MiradorContext = createContext();


const MiradorProvider = ({ children }) => {
    const [viewpointData, setViewpointData] = useState([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [modalInfo, setModalInfo] = useState(null);
    const [modalType, setModalType] = useState(null);



    useEffect(() => { 
        getMiradores();
    }, []);
        

    const openModal = (info, type) => {
        setIsModalOpen(true);
        setModalInfo(info);
        setModalType(type);
    };

    const closeModal = () => {
        setIsModalOpen(false);
        setModalInfo(null);
        setModalType(null);
    };



    const getMiradores = async () => {
        try {
            const { data } = await clientAxios(`/viewpointcard`);
            setViewpointData(data.data);
        } catch (error) {
            console.log(error);
        }
    };

    return (
        <MiradorContext.Provider
            value={{
                viewpointData,
                setViewpointData,
                
                isModalOpen,
                modalInfo,
                modalType,
                openModal,
                closeModal,
            }}
        >
            {children}
        </MiradorContext.Provider>
    );
}


export { MiradorProvider };
export default MiradorContext;