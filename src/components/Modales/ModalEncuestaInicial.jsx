import React, { useEffect, useState } from 'react'
import jardin2 from '../../assets/jardin1.jpg';
import useConfiguracion from '../../hooks/configuracion/useConfiguracion';
import Cookies from 'js-cookie';
import useSistemaTrack from '../../hooks/sistemaTrack/useSistemaTrack';

const ModalEncuestaInicial = () => {
    const {encuestaInicialActivate, setEncuestaInicialActivate  , 
        setDiscapacidad, 
        rangoEtario,   
        setRangoEtario, 
        genero, 
        setGenero, 
        cantidadAcompanantes,
        setCantidadAcompanantes,
        aceptoCookies, 
        setAceptoCookies,
        postEncuestaInicial } = useConfiguracion();
        const [enLugar, setEnLugar] = useState("false");
    useEffect(() => {
        const encuestaInicialActivateCookie = Cookies.get('encuestaInicialActivate');
        if(encuestaInicialActivateCookie !== 'true') {
            document.getElementById('my_modal_4').showModal();
        }else{
            document.getElementById('my_modal_4').close();
        }
    }, []);

    const handleAceptar = async () => {

        if(enLugar === "true"){
            Cookies.set('desactivarEncuestaTemporal', 'true', { expires: 1/24 });
            document.getElementById('my_modal_4').close();
            return;
        }
        if(aceptoCookies === false)
            Cookies.set('userId', "Anonimo", { expires: 30 }); 
        Cookies.set('encuestaInicialActivate', true ); 
        postEncuestaInicial().then((status) => {
            if(status === true){
                console.log(status)
                document.getElementById('my_modal_4').close();
            }
        }
        )};
        

    return (
        <dialog id="my_modal_4" className="modal">
            <div className="modal-box w-11/12 max-w-5xl bg-white card lg:card-side shadow-xl">
                
                    <figure><img src={jardin2} alt="Album"/></figure>
                    <div className="card-body overflow-y-auto max-h-screen">
                        <h2 className="card-title">Bienvenido al Jardín Botánico Uach</h2>
                        <p>Por favor contestar la siguiente encuesta y confirmar los términos y condiciones para utilizar la aplicación</p>
                        <div className="divider"></div>
                        <form className="w-full max-w-lg mx-auto">

                            <div className="flex flex-wrap -mx-3 mb-6">


                            <div className="w-full px-3">
                                <label className="block uppercase tracking-wide text-gray-700 text-xs font-bold mb-2" htmlFor="en-lugar">
                                    ¿Te encuentras en el Jardín Botánico?
                                </label>
                                <div className="flex items-center">
                                    <input 
                                        type="radio" 
                                        className='checkbox checkbox-accent mr-2'
                                        id="en-lugar-false" 
                                        name="en-lugar" 
                                        value="false" 
                                        checked={enLugar === "false"} 
                                        onChange={e => setEnLugar(e.target.value)}
                                    />
                                    <label htmlFor="en-lugar-true" className="mr-4">Sí</label>
                                    <input 
                                        type="radio" 
                                        className='checkbox checkbox-accent mr-2'
                                        id="en-lugar-true" 
                                        name="en-lugar" 
                                        value="true" 
                                        checked={enLugar === "true"} 
                                        onChange={e => setEnLugar(e.target.value)}
                                    />
                                    <label htmlFor="en-lugar-false">No</label>
                                </div>
                            </div>
                            
                            
                            {enLugar === 'false' && (
                                <div>
                                   <div className="w-full px-3 mt-4">
                                <label className="block uppercase tracking-wide text-gray-700 text-xs font-bold mb-2" htmlFor="rango-etario">
                                    Rango Etario
                                </label>
                                <select 
                                className="appearance-none block w-full bg-gray-200 text-gray-700 border rounded py-3 px-4 mb-3 leading-tight focus:outline-none focus:bg-white"
                                value={rangoEtario}
                                onChange={e => setRangoEtario(e.target.value)}
                                >
                                    <option value = "" disabled>Seleccionar</option>
                                    <option>1-5</option>
                                    <option>6-12</option>
                                    <option>13-17</option>
                                    <option>18-25</option>
                                    <option>26-35</option>
                                    <option>36-45</option>
                                    <option>46-55</option>
                                    <option>56+</option>
                                </select>
                                </div>
                                <div className="w-full px-3 mt-6">
                                <label className="block uppercase tracking-wide text-gray-700 text-xs font-bold mb-2" htmlFor="genero">
                                    Género
                                </label>
                                <select 
                                    className="appearance-none block w-full bg-gray-200 text-gray-700 border rounded py-3 px-4 mb-3 leading-tight focus:outline-none focus:bg-white"
                                    value={genero}
                                    onChange={e => setGenero(e.target.value)}
                                    >
                                    <option value = "" disabled>Seleccionar</option>
                                    <option>Masculino</option>
                                    <option>Femenino</option>
                                    <option>Otro</option>
                                    <option>Prefiero no decirlo</option>
                                </select>
                                </div>
                                <div className="w-full px-3 mt-6">
                                <label className="block uppercase tracking-wide text-gray-700 text-xs font-bold mb-2" htmlFor="discapacidad">
                                    Presenta algún tipo de discapacidad
                                </label>
                                <div className="mt-2">
                                <div>
                                    <label className="inline-flex items-center">
                                        <input 
                                        type="checkbox" 
                                        className="checkbox checkbox-accent mr-2"
                                        value={"Ninguna"}
                                        onChange={e => {
                                            if (e.target.checked) {
                                            // Si se selecciona "Ninguna", se limpia cualquier otra selección
                                            setDiscapacidad(['Ninguna']);
                                            } else {
                                            // Si se desmarca "Ninguna", se limpia el array
                                            setDiscapacidad([]);
                                            }
                                        }}
                                        />
                                        <span className="ml-2">Ninguna</span>
                                    </label>
                                    </div>
                                    <div>
                                    <label className="inline-flex items-center">
                                        <input 
                                            type="checkbox" 
                                            className="checkbox checkbox-accent mr-2"
                                            value={"Visual"}
                                            onChange={e => {
                                                if (e.target.checked) {
                                                    setDiscapacidad(prev => [...prev, e.target.value]);
                                                } else {
                                                    setDiscapacidad(prev => prev.filter(value => value !== e.target.value));
                                                }
                                              }}
                                         />
                                        <span className="ml-2">Visual</span>
                                    </label>
                                    </div>
                                    <div>
                                    <label className="inline-flex items-center">
                                        <input 
                                            type="checkbox" 
                                            className="checkbox checkbox-accent mr-2"
                                            value={"Auditiva"} 
                                            onChange={e => {
                                                if (e.target.checked) {
                                                    setDiscapacidad(prev => [...prev, e.target.value]);
                                                } else {
                                                    setDiscapacidad(prev => prev.filter(value => value !== e.target.value));
                                                }
                                              }}
                                        />
                                        <span className="ml-2">Auditiva</span>
                                    </label>
                                    </div>
                                    <div>
                                    <label className="inline-flex items-center">
                                        <input 
                                            type="checkbox" 
                                            className="checkbox checkbox-accent mr-2" 
                                            value={"Motriz"}
                                            onChange={e => {
                                                if (e.target.checked) {
                                                    setDiscapacidad(prev => [...prev, e.target.value]);
                                                } else {
                                                    setDiscapacidad(prev => prev.filter(value => value !== e.target.value));
                                                }
                                              }}
                                        />
                                        <span className="ml-2">Motriz</span>
                                    </label>
                                    </div>
                                    <div>
                                    <label className="inline-flex items-center">
                                        <input 
                                            type="checkbox" 
                                            className="checkbox checkbox-accent mr-2"
                                            value={"Otra"}
                                            onChange={e => {
                                                if (e.target.checked) {
                                                    setDiscapacidad(prev => [...prev, e.target.value]);
                                                } else {
                                                    setDiscapacidad(prev => prev.filter(value => value !== e.target.value));
                                                }
                                              }} 
                                        />
                                        <span className="ml-2">Otra</span>
                                    </label>
                                    </div>
                                    
                                    <div>
                                    <label className="inline-flex items-center">
                                        <input 
                                            type="checkbox" 
                                            className="checkbox checkbox-accent mr-2" 
                                            value={"Prefiero no decirlo"}
                                            onChange={e => {
                                                if (e.target.checked) {
                                                    setDiscapacidad(prev => [...prev, e.target.value]);
                                                } else {
                                                    setDiscapacidad(prev => prev.filter(value => value !== e.target.value));
                                                }
                                              }}
                                        />
                                        <span className="ml-2">Prefiero no decirlo</span>
                                    </label>
                                    </div>
                                </div>
                                </div>
                                <div className="w-full px-3 mt-6">
                                <label className="block uppercase tracking-wide text-gray-700 text-xs font-bold mb-2" htmlFor="acompanantes">
                                    Cantidad de Acompañantes
                                </label>
                                <input 
                                    className="appearance-none block w-full bg-gray-200 text-gray-700 border rounded py-3 px-4 mb-3 leading-tight focus:outline-none focus:bg-white" 
                                    id="acompanantes" 
                                    type="number" 
                                    min="0"
                                    value={cantidadAcompanantes}
                                    onChange={e => setCantidadAcompanantes(e.target.value)}
                                     />
                                </div>
                                </div>
                            )}

                                
                                
                                <div className="w-full px-3 mt-6">
                                    <label className="inline-flex items-center">
                                        <input 
                                            type="checkbox" 
                                            id="acepto-cookies" 
                                            className="checkbox checkbox-accent mr-2"
                                            checked={aceptoCookies}
                                            onChange={e => setAceptoCookies(e.target.checked)}
                                            
                                        />
                                        <span className="ml-2 text-sm">Acepto el uso de cookies para mejorar mi experiencia en el sitio.</span>
                                    </label>
                                </div>
                                
                            </div>

  
                        </form>

                        <div className="card-actions justify-end">
                            <button className="btn   text-white bg-green-500" onClick={handleAceptar}>Aceptar</button>
                        </div>
                    </div>
                </div>
            
        </dialog>
    )
}

export default ModalEncuestaInicial