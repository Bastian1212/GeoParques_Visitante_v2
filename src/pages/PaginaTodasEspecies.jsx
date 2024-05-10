import React, {useState, useEffect} from 'react'
import { useLocation } from 'react-router-dom';
import TarjetaEspecie from '../components/componenteEspecies/TarjetaEspecie'
import useFichaArbol from '../hooks/useFichaArboles/useFichaArbol'
import PopupHandler from '../components/Modales/PopupHandler';
import { useTranslation } from 'react-i18next';
import ModalReporteVisitante from '../components/Modales/ModalReporteVisitante';
const PaginaTodasEspecies = () => {

const location = useLocation();

  const {t} = useTranslation();
  const {fichaArbolData, isModalOpenI, modalType, closeModalI, modalInfo} = useFichaArbol();


  const [searchTerm, setSearchTerm] = useState("");

  const handleSearchChange = (event) => {
    setSearchTerm(event.target.value);
  };

  const filteredData = searchTerm
      ? fichaArbolData.filter((data) =>
          data.binomialName.toLowerCase().includes(searchTerm.toLowerCase()) ||
          data.commonName.some(name => name.toLowerCase().includes(searchTerm.toLowerCase()))
        )
      : fichaArbolData;

  const textoEspecies =  t('textoEspecies', { returnObjects: true });

  useEffect(() => {
    if (location.state && location.state.scrollPosition) {
      window.scrollTo(0, location.state.scrollPosition);
    }
  }, []);
  return (
    <div className="bg-gray-100 min-h-screen pb-20 md:pb-0  ">
      {/* Encabezado */}
   <header className="bg-white shadow py-6 px-6 mb-4 border rounded-md flex justify-between items-center sticky top-0 z-10 overflow-x-hidden">
  <div className="container mx-auto flex flex-col sm:flex-row justify-between">
    <h1 className="text-3xl font-bold tracking-tight text-gray-900 mb-4 sm:mb-0">{textoEspecies.titulo}</h1>
    <div className="relative w-full sm:w-1/3">
      <input
        type="search" 
        value={searchTerm}
        onChange={handleSearchChange}
        className="border border-gray-300 rounded-full py-2 pl-4 pr-10 block w-full focus:outline-none focus:border-green-500"
        placeholder={textoEspecies.buscar}
      />
       <button className="absolute inset-y-0 right-0 flex items-center px-4 bg-green-500 rounded-r-full  hover:bg-green-600" >
    <svg className="h-6 w-6 text-white" fill="none" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24" stroke="currentColor">
  <path d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path>
</svg>
  </button>
      {/* <svg className="absolute inset-y-0 right-0 flex items-center px-4 bg-green-500 rounded-r-full" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" onClick={() => setSearchTerm('')}>
        <path d="M6 18L18 6M6 6l12 12"></path>
      </svg> */}
  </div>
  </div>
</header>


      {/* Cuerpo */}  
      <main className="container mx-auto p-4 ">
        <div className="container mx-auto grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {filteredData.map((especieData, index) => (
            <TarjetaEspecie key={index} especieData={especieData} />
          ))}
        </div>

        <div className="relative z-10">
        {isModalOpenI && <PopupHandler type={modalType} info={modalInfo} isOpen={ isModalOpenI} closePopup={closeModalI} />}
        
        </div>
        <ModalReporteVisitante />
      </main>
      
    </div>
  )
}

export default PaginaTodasEspecies