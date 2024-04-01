import React, { useState } from 'react'
import Cookies from 'js-cookie';
import useConfiguracion from '../../hooks/configuracion/useConfiguracion';
const ModalConfiguracion = () => {

  
    const {idioma, setIdioma} = useConfiguracion();
    const handleClick = () => {
        const cookies = Cookies.get(); // Obtiene todas las cookies

        for (let cookieName in cookies) {
            Cookies.remove(cookieName); // Elimina cada cookie
        }
        window.location.href = '/';
    }

    
    const handleClickAceptar = () => {
        Cookies.set('idioma', idioma, { expires: 31 }); // Guarda el idioma en una cookie que expira en 7 días
        // Aquí puedes agregar más lógica para el manejo del clic del botón, si es necesario
        window.location.reload();
    }

    return (
        <dialog id="my_modal_3_config" className="modal">
            <div className="modal-box">
                <form method="dialog">
                    {/* if there is a button in form, it will close the modal */}
                    <button className="btn btn-sm btn-circle btn-ghost absolute right-2 top-2">✕</button>
                </form>
                <h1 className="text-2xl font-bold text-gray-800 text-center  mb-4">Configuración</h1>
                            <div className="divider"></div>
                <div className="flex flex-col items-center justify-center">
                    <div className="flex flex-col items-center justify-center">
                        <div className="flex flex-col items-center justify-center">
                
                            
               
                            <div className="flex flex-col items-center justify-center">
                                <div className="flex flex-col items-center justify-center">
                                    <div className="flex flex-col items-center justify-center">
                                        <label className="text-gray-800 mb-2">Idioma</label>
                                        <select 
                                            name="language" 
                                            id="language" 
                                            className="px-3 py-1 rounded-md border-2focus:outline-none sm:w-64 select select-success w-full max-w-xs"
                                            value={idioma}
                                            onChange={e => setIdioma(e.target.value)}
                                        >
                                            <option value="es">Español</option>
                                            <option value="en">Inglés</option>
                                        </select>
                                    </div>
                                </div>
                            </div>
                            {/* <div className="divider"></div>  */}
                            <div className="flex flex-col items-center justify-center mt-4">
                                <button className="btn   text-white bg-green-500" onClick={handleClick}>Restaurar datos</button>
                            </div>
              
                        </div>
                    </div>
                </div>
                <div className="divider"></div> 
                <div className="modal-action flex justify-end space-x-2">
                    <button className="btn" >Cancelar</button>
                    <button className="btn bg-green-500 text-white" onClick={handleClickAceptar}>Aplicar cambio</button>
                </div>
            </div>
        </dialog>
    )
}

export default ModalConfiguracion