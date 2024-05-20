import React, { useState } from 'react';
import useFichaArbol from '../../hooks/useFichaArboles/useFichaArbol';
import useConfiguracion from '../../hooks/configuracion/useConfiguracion';
import useArboles from '../../hooks/arboles/useArboles';
import { useTranslation } from 'react-i18next';
const BuscadorMapa = ({toggleDrawer}) => {

    const { t } = useTranslation();
    const  {fichaArbolData} = useFichaArbol();
    const {getTreeByFilterFicha} = useArboles();
    const {setOpcionArbolesFiltroFicha, setTipoDeDataMapa} = useConfiguracion();
    
    const [filteredSuggestions, setFilteredSuggestions] = useState([]);
    const [selecionado, setSelecionado] = useState({} );
    const [inputValue, setInputValue] = useState('');
  

    //busca las especies que coincidan con lo ingresado en el buscador
   const onChange = (e) => {
  const userInput = e.target.value.toLowerCase();
  setInputValue(userInput);
  setFilteredSuggestions(fichaArbolData.filter((suggestion) => {
    const binomialNameMatch = suggestion.binomialName.toLowerCase().includes(userInput);
    const commonNameMatch = Array.isArray(suggestion.commonName) && suggestion.commonName.some(name => name.toLowerCase().includes(userInput));
    return binomialNameMatch || commonNameMatch;
  }));
}


    //cuando se selecciona una especie en la lista del buscador
    const handleClick = (e) => {
        setInputValue(e.binomialName);
        setFilteredSuggestions([]);
        setSelecionado(e);
        
    } 

    // realiza la busqueda de la especie seleccionada. Ademas de validar que se haya seleccionado una especie
      const handleClickBusqueda = async (e) => {
      setInputValue(e.binomialName);
      setFilteredSuggestions([]);
      setSelecionado(e);
      if (inputValue !== '' && e !== null ) {
        await getTreeByFilterFicha(e._id); // Utiliza e._id en lugar de selecionado._id
        setOpcionArbolesFiltroFicha(true);
        setTipoDeDataMapa("data_filtrada_buscador");
        setInputValue('');

        
        
      }
      toggleDrawer();


}
    const textoBuscadorDrawer = t('textoBuscadorDrawer', { returnObjects: true });

    
    return ( 
        <div className="relative">
  <input
    type="text"
    value={inputValue}
    onChange={onChange}
    className="border border-gray-300 rounded-full py-2 pl-4 pr-10 block w-full focus:outline-none focus:border-green-500"
    placeholder={textoBuscadorDrawer.placeholder}
  />
  <button className="absolute inset-y-0 right-0 flex items-center px-4 bg-green-500 rounded-r-full" onClick={() => handleClickBusqueda()}>
    <svg className="h-6 w-6 text-white" fill="none" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24" stroke="currentColor">
  <path d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path>
</svg>
  </button>
  {filteredSuggestions.length > 0 && inputValue !== '' && (
  <ul className="absolute z-10 left-0 right-0 mt-1 rounded-md bg-white shadow-lg border border-gray-300 overflow-auto max-h-60">
    {filteredSuggestions.map((suggestion, index) => (
      <li key={index} className="px-4 py-2 hover:bg-gray-100 cursor-pointer" onClick={(e) => handleClickBusqueda(suggestion)}>
    
        {suggestion.commonName && ` (${suggestion.commonName.join(', ')})`}
      </li>
    ))}
  </ul>
)}
</div>
      );
}

export default BuscadorMapa