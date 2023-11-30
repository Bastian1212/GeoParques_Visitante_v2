import { useState, createContext } from "react";
import clientAxios from "../../config/ClienteAxios";

const MiradorContext = createContext();


const MiradorProvider = ({ children }) => {
    const [miradorData, setMiradorData] = useState([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [modalInfo, setModalInfo] = useState(null);
    const [modalType, setModalType] = useState(null);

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

    const getMiradorDataById = async (id) => {
        try {
            const { data } = await clientAxios(`/miradores/${id}`);
            return data.data;
        } catch (error) {
            console.log(error);
        }
    };

    return (
        <MiradorContext.Provider
            value={{
                miradorData,
                setMiradorData,
                getMiradorDataById,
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