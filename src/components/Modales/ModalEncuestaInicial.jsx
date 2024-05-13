import React, { useEffect, useState } from 'react'
import jardin2 from '../../assets/jardin1.jpg';
import useConfiguracion from '../../hooks/configuracion/useConfiguracion';
import Cookies from 'js-cookie';
import useSistemaTrack from '../../hooks/sistemaTrack/useSistemaTrack';
import { useTranslation } from 'react-i18next';
const ModalEncuestaInicial = () => {
    const { t } = useTranslation();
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
        postEncuestaInicial,
        setIdioma,
        idioma, 
        selectIdiomaI18neEncuesta, 
        generarInvitado
        } = useConfiguracion();
        const [enLugar, setEnLugar] = useState("false");
    useEffect(() => {
    const encuestaInicialActivateCookie = Cookies.get('encuestaInicialActivate');
    const desactivarEncuestaTemporaloCokie = Cookies.get('desactivarEncuestaTemporal');


    if(encuestaInicialActivateCookie !== 'true'  && desactivarEncuestaTemporaloCokie !== 'true') {
        document.getElementById('my_modal_4').showModal();
    }else{

   
        document.getElementById('my_modal_4').close();
    }
}, []);
    const handleAceptar = async () => {

        if(enLugar === 'true'){

            generarInvitado(); 

            if(aceptoCookies === false){
                Cookies.set('userId', "Anonimo", { expires: 1 }); 
                document.getElementById('my_modal_4').close();
                Cookies.set('desactivarEncuestaTemporal', true, { expires: 1 });
                Cookies.set('encuestaInicialActivate', true  , { expires: 1 });
                document.getElementById('my_modal_5_usabilidad').showModal();
                return;
            }
            Cookies.set('desactivarEncuestaTemporal', true, { expires: 1 });
            document.getElementById('my_modal_4').close();
           
                 
        }else{
            if(aceptoCookies === false){
                Cookies.set('userId', "Anonimo", { expires: 360 }); 
                document.getElementById('my_modal_4').close();
                Cookies.set('encuestaInicialActivate', true  , { expires: 1 }); 
                document.getElementById('my_modal_5_usabilidad').showModal();
                return;
            }
            Cookies.set('encuestaInicialActivate', true  , { expires: 360 }); 
            postEncuestaInicial().then((status) => {
                if(status === true){
                    console.log(status)
                    document.getElementById('my_modal_4').close();
                }
            }
            )};
            
            document.getElementById('my_modal_5_usabilidad').showModal();
        }

     
        



        

    const textoEncuesta = t('textoEncuesta', { returnObjects: true });
        

    return (
        <dialog id="my_modal_4" className="modal">
            <div className="modal-box w-11/12 max-w-5xl bg-white card lg:card-side shadow-xl">
                
                    <figure><img src={jardin2} alt="Album"/></figure>
                    <div className="card-body overflow-y-auto max-h-screen">
                        <h2 className="card-title">{textoEncuesta.titulo}</h2>
                        <p>{textoEncuesta.subtitulo}</p>
                        <div className="divider"></div>
                        <form className="w-full max-w-lg mx-auto">

                        <div className="flex flex-wrap -mx-3 mb-6">
                                <div className="w-full px-3">
                                    <label className="block uppercase tracking-wide text-gray-700 text-xs font-bold mb-2" htmlFor="idioma">
                                        {textoEncuesta.idioma}
                                    </label>
                                    <select 
                                        name="idioma" 
                                        id="idioma" 
                                        className="px-3 py-1 rounded-md border-2focus:outline-none sm:w-64 select select-success w-full max-w-xs"
                                        value={idioma}
                                        onChange={e => selectIdiomaI18neEncuesta(e.target.value)}
                                    >   <option value = "" disabled>{textoEncuesta.textoSeleccionar}</option>
                                        <option value="es">{textoEncuesta.idiomaSelect.es}</option>
                                        <option value="en">{textoEncuesta.idiomaSelect.en}</option>
                                    </select>
                                </div>
                            </div>
                            <div className="flex flex-wrap -mx-3 mb-6">
                            <div className="w-full px-3">
                                <label className="block uppercase tracking-wide text-gray-700 text-xs font-bold mb-2" htmlFor="en-lugar">
                                    {textoEncuesta.enLugar}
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
                                    <label htmlFor="en-lugar-true" className="mr-4">{textoEncuesta.si}</label>
                                    <input 
                                        type="radio" 
                                        className='checkbox checkbox-accent mr-2'
                                        id="en-lugar-true" 
                                        name="en-lugar" 
                                        value="true" 
                                        checked={enLugar === "true"} 
                                        onChange={e => setEnLugar(e.target.value)}
                                    />
                                    <label htmlFor="en-lugar-false">{textoEncuesta.no}</label>
                                </div>
                            </div>
                            
                            
                            {enLugar === 'false' && (
                                <div>
                                   <div className="w-full px-3 mt-4">
                                <label className="block uppercase tracking-wide text-gray-700 text-xs font-bold mb-2" htmlFor="rango-etario">
                                    {textoEncuesta.rangoEtario}
                                </label>
                                <select 
                                className="px-3 py-1 rounded-md border-2focus:outline-none sm:w-64 select select-success w-full max-w-xs"
                                value={rangoEtario}
                                onChange={e => setRangoEtario(e.target.value)}
                                >
                                    <option value = "" disabled>{textoEncuesta.textoSeleccionar}</option>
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
                                    {textoEncuesta.genero}
                                </label>
                                <select 
                                    className="px-3 py-1 rounded-md border-2focus:outline-none sm:w-64 select select-success w-full max-w-xs"
                                    value={genero}
                                    onChange={e => setGenero(e.target.value)}
                                    >
                                    <option value = "" disabled>{textoEncuesta.textoSeleccionar}</option>
                                    <option value="Masculino" >{textoEncuesta.generoType.masculino}</option>
                                    <option value="Femenino">{textoEncuesta.generoType.femenino}</option>
                                    <option value="Otro">{textoEncuesta.generoType.otro}</option>
                                    <option value="Prefiero no decirlo">{textoEncuesta.generoType.prefieroNoDecirlo}</option>
                                </select>
                                </div>
                                <div className="w-full px-3 mt-6">
                                <label className="block uppercase tracking-wide text-gray-700 text-xs font-bold mb-2" htmlFor="discapacidad">
                                    {textoEncuesta.discapacidad}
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
                                        <span className="ml-2">{textoEncuesta.tipoDiscapacidad.ninguna}</span>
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
                                        <span className="ml-2">{textoEncuesta.tipoDiscapacidad.visual}</span>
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
                                        <span className="ml-2">{textoEncuesta.tipoDiscapacidad.auditiva}</span>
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
                                        <span className="ml-2">{textoEncuesta.tipoDiscapacidad.motriz}</span>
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
                                        <span className="ml-2">{textoEncuesta.tipoDiscapacidad.otra}</span>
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
                                        <span className="ml-2">{textoEncuesta.tipoDiscapacidad.prefieroNoDecirlo}</span>
                                    </label>
                                    </div>
                                </div>
                                </div>
                                <div className="w-full px-3 mt-6">
                                <label className="block uppercase tracking-wide text-gray-700 text-xs font-bold mb-2" htmlFor="acompanantes">
                                    {textoEncuesta.acompanantes}
                                </label>
                                <input 
                                    className="px-3 py-1 rounded-md border-2focus:outline-none sm:w-64 select select-success w-full max-w-xse" 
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
                                        <span className="ml-2 text-sm">{textoEncuesta.aceptoCookies}</span>
                                    </label>
                                </div>
                                
                            </div>

  
                        </form>

                        <div className="card-actions justify-end">
                            <button className="btn   text-white bg-green-500" onClick={handleAceptar}>{textoEncuesta.aceptar}</button>
                        </div>
                    </div>
                </div>
            
        </dialog>
    )
}

export default ModalEncuestaInicial