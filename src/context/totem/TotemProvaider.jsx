import { useState, createContext } from "react";
import clientAxios from "../../config/ClienteAxios";

const TotemContext = createContext();

const TotemProvider = ({ children }) => {
  const [totemData, setTotemData] = useState([]);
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

  const getTotemDataById = async (id) => {
    try {
      const { data } = await clientAxios(`/totems/${id}`);
      return data.data;
    } catch (error) {
      console.log(error);
    }
  };

  return (
    <TotemContext.Provider
      value={{
        totemData,
        setTotemData,
        getTotemDataById,
        isModalOpen,
        modalInfo,
        modalType,
        openModal,
        closeModal,
      }}
    >
      {children}
    </TotemContext.Provider>
  );
};

export { TotemProvider };
export default TotemContext;
