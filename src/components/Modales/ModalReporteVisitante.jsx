import React, { useState } from 'react';
import useConfiguracion from '../../hooks/configuracion/useConfiguracion';
import AlertaWarning from '../alerta/AlertaWarning';
import { configToastMapa } from '../../helpers/ConfigToast'
import { ToastContainer, toast } from 'react-toastify';
import { useTranslation } from 'react-i18next';
function ModalReporteVisitante() {
  const {setSeleccionReporte, seleccionReporte, descripcionReporteProblema,setDescripcionReporteProblema, setReporteProblemaActivate,  setDataArbolReporteProblema, setDataFichaReporteProblema, postReporteProblema} = useConfiguracion();
  const [mostrarAlerta, setMostrarAlerta] = useState(false);
  const { t } = useTranslation();
  const textoReporte = t('textoReporte', { returnObjects: true });

  const handleSumit = (e) => {
    e.preventDefault();
    console.log(seleccionReporte);
    console.log(descripcionReporteProblema);
    if(seleccionReporte.length === 0){
        
        toast.warning(textoReporte.mensajesAviso.msgWarningSelect);
        // setMostrarAlerta(true);

        return
         
    }
    if (seleccionReporte.includes("Otros") && descripcionReporteProblema.trim() === "") {
        // Aquí puedes manejar el caso en que seleccionReporte incluye "Otros" y descripcionReporteProblema está vacío

        toast.warning(textoReporte.mensajesAviso.msgWarningDescription);


        return
    }
    postReporteProblema().then((data) => {
        
        if(data === true){
          toast.success(textoReporte.mensajesAviso.msgWarningSend)
        }
    })
     document.getElementById('my_modal_5').close();

  }

  const handleCancel = () => {
    setSeleccionReporte([]);
    setDescripcionReporteProblema("")
    setReporteProblemaActivate(false);
    setDataArbolReporteProblema(null);
    setDataFichaReporteProblema(null);
    document.getElementById('my_modal_5').close();

}



  return (
    <>
        {mostrarAlerta && <AlertaWarning/>}
        <dialog id="my_modal_5" className="modal modal-bottom sm:modal-middle">
        <div className="modal-box bg-white p-4 sm:p-6 lg:p-8">
            
            <h3 className="font-bold text-lg mb-4">{textoReporte.titulos.tituloH3} </h3>
        
            <h4 className="mb-4">{textoReporte.titulos.tituloH4}</h4>
            <form method="dialog" className="space-y-4" onSubmit={handleSumit}>
                <div className="flex items-center">
                    <input 
                      type="checkbox" 
                      name="reporte" 
                      value="Árbol no está en la posición correcta"  
                      className="checkbox checkbox-accent mr-2" 
                      checked={seleccionReporte.includes("Árbol no está en la posición correcta")}
                      onChange={e => {
                        if (e.target.checked) {
                            setSeleccionReporte(prev => [...prev, e.target.value]);
                        } else {
                            setSeleccionReporte(prev => prev.filter(value => value !== e.target.value));
                        }
                      }}
                    />
                    <label>{textoReporte.tipoReporte.arbolPosicion}</label>
                </div>
                <div className="flex items-center">
                    <input 
                      type="checkbox" 
                      name="reporte" 
                      value="Error en la información de la ficha del árbol"  
                      className="checkbox checkbox-accent mr-2" 
                      checked={seleccionReporte.includes("Error en la información de la ficha del árbol")}
                      onChange={e => {
                        if (e.target.checked) {
                            setSeleccionReporte(prev => [...prev, e.target.value]);
                        } else {
                            setSeleccionReporte(prev => prev.filter(value => value !== e.target.value));
                        }
                      }}
                    />
                    <label>{textoReporte.tipoReporte.errorFicha}</label>
                </div>
                <div className="flex items-center">
                    <input 
                      type="checkbox" 
                      name="reporte" 
                      value="Imagen no carga en la ficha"  
                      className="checkbox checkbox-accent mr-2"
                      checked={seleccionReporte.includes("Imagen no carga en la ficha")} 
                      onChange={e => {
                        if (e.target.checked) {
                            setSeleccionReporte(prev => [...prev, e.target.value]);
                        } else {
                            setSeleccionReporte(prev => prev.filter(value => value !== e.target.value));
                        }
                      }}
                    />
                    <label>{textoReporte.tipoReporte.imagenNoCarga}</label>
                </div>
                <div className="flex items-center">
                    <input 
                      type="checkbox" 
                      name="reporte" 
                      value="QR en mal estado"  
                      className="checkbox checkbox-accent mr-2" 
                      checked={seleccionReporte.includes("QR en mal estado")}
                      onChange={e => {
                        if (e.target.checked) {
                            setSeleccionReporte(prev => [...prev, e.target.value]);
                        } else {
                            setSeleccionReporte(prev => prev.filter(value => value !== e.target.value));
                        }
                      }}
                    />
                    <label>{textoReporte.tipoReporte.qrMalEstado}</label>
                </div>
                <div className="flex items-center">
                    <input 
                      type="checkbox" 
                      name="reporte" 
                      value="Otros"  
                      className="checkbox checkbox-accent mr-2" 
                      checked={seleccionReporte.includes("Otros")}
                      onChange={e => {
                        if (e.target.checked) {
                            setSeleccionReporte(prev => [...prev, e.target.value]);
                        } else {
                            setSeleccionReporte(prev => prev.filter(value => value !== e.target.value));
                        }
                      }}
                    />
                    <label>{textoReporte.tipoReporte.otros}</label>
                </div>
                <div>
                    <label className="block mb-2">{textoReporte.descripcion}</label>
                    <textarea 
                        className="textarea textarea-success w-full p-2 border rounded bg-white " 
                        placeholder="" 
                        value={descripcionReporteProblema} 
                        onChange={e => setDescripcionReporteProblema(e.target.value)}
                        
                        >

                        </textarea>
                </div>
                <div className="flex justify-end space-x-4">
                    <button  className="bg-green-500 text-white btn mt-4 " type="submit" onClick={handleSumit} >{textoReporte.botton.enviar}</button>
                    <button className="btn mt-4 border border-black "  onClick={handleCancel} >{textoReporte.botton.cancelar}</button>
                </div>
            </form>
        </div>
        <ToastContainer {...configToastMapa} />
        </dialog>
    </>
  )
}

export default ModalReporteVisitante