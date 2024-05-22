import { useNavigate } from 'react-router-dom';

import useFichaArbol from '../../hooks/useFichaArboles/useFichaArbol';
import useArboles from '../../hooks/arboles/useArboles';
import useConfiguracion from '../../hooks/configuracion/useConfiguracion';
import useSistemaTrack from '../../hooks/sistemaTrack/useSistemaTrack';
export const TarjetaEspecie = ({especieData}) => {
    
    const {getTreeByFilterFicha} = useArboles();
    const {openModalI} = useFichaArbol();
    const {setOpcionArbolesFiltroFicha, setOpcionesFiltroVistaEspecies} = useConfiguracion();
    const {postTackVistaEspecies} = useSistemaTrack();

    const handleClick = () => {
        console.log(especieData)
        openModalI(especieData, "TreeCard" );
        postTackVistaEspecies(especieData);
    }

    const navigate = useNavigate();
 
    const handleMapClick = () => {
        console.log(especieData._id)
        getTreeByFilterFicha(especieData._id); 
        setOpcionArbolesFiltroFicha(true);
        setOpcionesFiltroVistaEspecies(true);

        navigate("/mapa");
    }

    return (
    <div className="w-full max-w-sm transition duration-500 border-2 border-gray-200 rounded-lg bg-white hover:scale-105 shadow-lg overflow-hidden">
    <img onClick={handleClick} className="object-cover h-48 w-full" src={especieData.images[0]} alt="Imagen" />
    <div className="p-5 sm:p-4 md:p-6 lg:p-8">
        <h5 onClick={handleClick} className="mb-2 text-2xl font-bold tracking-tight text-gray-900 truncate">
            {especieData.commonName[0]}
        </h5>
        <div className="flex justify-between items-center">
            <p onClick={handleClick} className="mb-3 font-normal text-gray-700">
                {especieData.binomialName}
            </p>
            <button onClick={handleMapClick} className="px-3 py-1 text-white bg-green-500 rounded-md hover:bg-green-600">
                <i className='bx bx-map'></i>
            </button>
        </div>
    </div>
</div>
);

}

export default TarjetaEspecie;