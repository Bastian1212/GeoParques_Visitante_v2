import React from 'react'

function ModalReporteVisitante() {
  return (
    <>
        <dialog id="my_modal_5" className="modal modal-bottom sm:modal-middle">
        <div className="modal-box bg-white p-4 sm:p-6 lg:p-8">
            <h3 className="font-bold text-lg mb-4">Reportar especie </h3>
            <h4 className="mb-4">¿Cuál es tu tipo de reporte?</h4>
            <form method="dialog" className="space-y-4">
                <div className="flex items-center">
     
                <input type="checkbox" name="reporte" value="posicion_incorrecta"  className="checkbox checkbox-accent mr-2" />
                    {/* <input type="checkbox"  name="reporte" value="posicion_incorrecta" className="mr-2" /> */}
                    <label>Árbol no está en la posición correcta</label>
                </div>
                <div className="flex items-center">
                    {/* <input type="checkbox" name="reporte" value="error_informacion" className="mr-2" /> */}
                    <input type="checkbox" name="reporte" value="error_informacion"  className="checkbox checkbox-accent mr-2" />
                    <label>Error en la información de la ficha del árbol</label>
                </div>
                <div className="flex items-center">
                    {/* <input type="checkbox" name="reporte" value="imagen_no_carga" className="mr-2" /> */}
                    <input type="checkbox" name="reporte" value="imagen_no_carga"  className="checkbox checkbox-accent mr-2" />
                    <label>Imagen no carga en la ficha</label>
                </div>
                <div className="flex items-center">
                    
                    <input type="checkbox" name="reporte" value="qr_mal_estado"  className="checkbox checkbox-accent mr-2" />
                    <label>QR en mal estado</label>
                </div>
                <div>
                    <label className="block mb-2">Descripción:</label>
                    {/* <textarea name="descripcion" className="w-full p-2 border rounded"></textarea> */}
                    <textarea className="textarea textarea-success w-full p-2 border rounded bg-white " placeholder=""></textarea>
                </div>
                <div className="flex justify-end space-x-4">
                    <button className="bg-green-500 text-white btn mt-4">Enviar</button>
                    <button className="bg-red-500 text-white btn mt-4">Cancelar</button>
                </div>
            </form>
        </div>
        </dialog>
    </>
  )
}

export default ModalReporteVisitante