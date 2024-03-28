import { useState, createContext, useEffect } from "react";
import clientAxios from "../../config/ClienteAxios";

const TotemContext = createContext();

const TotemProvider = ({ children }) => {
  const [totemData, setTotemData] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalInfo, setModalInfo] = useState(null);
  const [modalType, setModalType] = useState(null);

  const [senderoData, setSenderoData] = useState(null);

  useEffect(() => {
    getTotems();    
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

  const getTotems = async () => {
    try {
      const { data } = await clientAxios(`/totems`);
      setTotemData(data.data);
    } catch (error) {
      console.log(error);
    }

  };

  const getSenderoAsociado = async (id) => {
    try {
      const { data } = await clientAxios(`/senderos/${id}`);
      setSenderoData(data.data);
    } catch (error) {
      console.log(error);
    }
  }

  return (
    <TotemContext.Provider
      value={{
        totemData,
        setTotemData,
        senderoData,
        getSenderoAsociado,
        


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
