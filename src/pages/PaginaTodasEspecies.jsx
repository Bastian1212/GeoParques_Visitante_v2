import React, {useState} from 'react'
import TarjetaEspecie from '../components/componenteEspecies/TarjetaEspecie'
import useFichaArbol from '../hooks/useFichaArboles/useFichaArbol'
import PopupHandler from '../components/Modales/PopupHandler';
import { useTranslation } from 'react-i18next';

const PaginaTodasEspecies = () => {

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
  return (
    <div className="bg-gray-100 min-h-screen pb-20 md:pb-0">
      {/* Encabezado */}
      <header className="bg-white shadow py-6 px-6 mb-4 border rounded-md flex justify-between items-center">
        <div className="container mx-auto flex flex-col sm:flex-row justify-between">
          <h1 className="text-3xl font-bold tracking-tight text-gray-900 mb-4 sm:mb-0">{textoEspecies.titulo}</h1>
          <div className="flex items-center sm:ml-10">
            <div className="rounded-md">
              <input 
                type="search" 
                placeholder={textoEspecies.buscar}
                className="px-3 py-1 rounded-md border-2 border-gray-400 focus:outline-none sm:w-64"
                value={searchTerm}
                onChange={handleSearchChange} />
            </div>
            <button className="px-3 py-1 text-white bg-green-500 rounded-md ml-2">
              <i class='bx bx-search-alt' ></i>
            </button>
          </div>
        </div>
      </header>


      {/* Cuerpo */}  
      <main className="container mx-auto p-4">
        <div className="container mx-auto grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {filteredData.map((especieData, index) => (
            <TarjetaEspecie key={index} especieData={especieData} />
          ))}
        </div>

        <div className="relative z-0">
        {isModalOpenI && <PopupHandler type={modalType} info={modalInfo} isOpen={ isModalOpenI} closePopup={closeModalI} />}
        </div>
      </main>
      
    </div>
  )
}

export default PaginaTodasEspecies