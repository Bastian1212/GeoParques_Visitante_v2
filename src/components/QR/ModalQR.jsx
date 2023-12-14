import React from 'react'
import QrScan from './QrScan'
function ModalQR({avsioErrorCodigoQR}) {
  return (


    <>
    <dialog id="my_modal_3" className="modal">
           
        <div className="modal-box  bg-white">
            <form method="dialog">
            {/* if there is a button in form, it will close the modal */}
            <button className="btn btn-sm btn-circle btn-ghost absolute right-2 top-2">✕</button>
            </form>
            <QrScan avsioErrorCodigoQR={avsioErrorCodigoQR}/>
        </div>
    </dialog>
    </>
    


  )
}

export default ModalQR