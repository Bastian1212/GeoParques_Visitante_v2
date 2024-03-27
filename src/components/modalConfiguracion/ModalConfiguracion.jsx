import React from 'react'
import Cookies from 'js-cookie';

const ModalConfiguracion = () => {
    const handleClick = () => {
        const cookies = Cookies.get(); // Obtiene todas las cookies

        for (let cookieName in cookies) {
            Cookies.remove(cookieName); // Elimina cada cookie
        }
        window.location.href = '/';
    }

    return (
        <dialog id="my_modal_3_config" className="modal">
            <div className="modal-box">
                <form method="dialog">
                    {/* if there is a button in form, it will close the modal */}
                    <button className="btn btn-sm btn-circle btn-ghost absolute right-2 top-2">✕</button>
                </form>
                <div className="flex flex-col items-center justify-center">
                    <div className="flex flex-col items-center justify-center">
                        <div className="flex flex-col items-center justify-center">
                            <h1 className="text-2xl font-bold text-gray-800  mb-4">Configuración</h1>
                            <div className="divider"></div> 
               
                            <div className="flex flex-col items-center justify-center">
                                <div className="flex flex-col items-center justify-center">
                                    <div className="flex flex-col items-center justify-center">
                                        <label className="text-gray-800 mb-2">Idioma</label>
                                        <select name="font-size" id="font-size" className="px-3 py-1 rounded-md border-2focus:outline-none sm:w-64 select select-success w-full max-w-xs">
                                            <option value="pequeno">Español</option>
                                            <option value="mediano">Ingles</option>
                                        </select>
                                    </div>
                                </div>
                            </div>
                            <div className="divider"></div> 
                            <div className="flex flex-col items-center justify-center mt-4">
                                <button className="btn   text-white bg-green-500" onClick={handleClick}>Restaurar datos</button>
                            </div>
                            
                        </div>
                    </div>
                </div>
            </div>
        </dialog>
    )
}

export default ModalConfiguracion