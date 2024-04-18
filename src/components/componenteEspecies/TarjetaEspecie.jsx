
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
        <div className="w-full max-w-sm transition duration-500 border-2 border-gray-900 rounded-3xl bg-slate-100 hover:scale-110">
            <img onClick={handleClick} className="rounded-t-3xl object-cover h-48 w-full" src={especieData.images[0]} alt="Imagen" />
            <div className="p-5">
                <h5 onClick={handleClick} className="mb-2 overflow-hidden text-2xl font-bold tracking-tight text-gray-900 truncate">
                    {especieData.commonName[0]}
                </h5>
                <div className="flex justify-between items-center">
                    <p onClick={handleClick} className="mb-3 font-normal text-gray-700">
                        {especieData.binomialName}
                    </p>
                    <button onClick={handleMapClick} className="px-3 py-1 text-white bg-green-500 rounded-md">
                        <i className='bx bx-map'></i>
                    </button>
                </div>
            </div>
        </div>
    );

}

export default TarjetaEspecie;