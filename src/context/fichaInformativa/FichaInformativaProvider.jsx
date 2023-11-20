import { useState, useEffect, createContext } from "react";
import { useNavigate } from "react-router-dom";
import clientAxios from "../../config/ClienteAxios";

const FichaInformativaContex = createContext();

const FichaInformativaProvider = ({ children }) => {
  const [fichaInformativaData, setFichaInformativaData] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const fetchData = async () => {
    try {
      const { data } = await clientAxios("/ficha-informativa-habilitados");
      setFichaInformativaData(data.data);
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    fetchData(); // Realiza una carga inicial al montar el componente

    // Establece un intervalo para actualizar la información cada 5 minutos (300,000 ms)
    const intervalId = setInterval(fetchData, 15000);

    // Limpia el intervalo cuando el componente se desmonta para evitar fugas de memoria
    return () => clearInterval(intervalId);
  }, []);

  const openModal = () => {
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
  };

  return (
    <FichaInformativaContex.Provider
      value={{
        fichaInformativaData,
        isModalOpen,
        openModal,
        closeModal,
      }}
    >
      {children}
    </FichaInformativaContex.Provider>
  );
};

export { FichaInformativaProvider };
export default FichaInformativaContex;
