import React from 'react'

import useConfiguracion from '../../hooks/configuracion/useConfiguracion'
const otherNames = (info) => {

    const count = info.commonName.length

    if (count == 2) {
        return (
            <div className="py-2">
                <p class="mr-4 text-gray-900 text-justify">Esta especie también es conocida como {info.commonName[1]}.</p>
            </div>
        )
    }

    if (count > 2) {
        const lastName = info.commonName[count - 1];
        const middleNames = info.commonName.slice(1, count - 1).join(", ")

        return (
            <div className="py-2">
                <p class="mr-4 text-gray-900 text-justify">Esta especie también es conocida como {middleNames} o {lastName}.</p>
            </div>
        )
    }
}

const taxonomy = (info) => {
    if (info && info.taxonomy) {
        const { kingdom, division, class: taxClass, order, family, genus, species } = info.taxonomy;

        return (
            <div className=" py-2">
                <p className="text-lg font-semibold text-gray-800">Taxonomía:</p>
                {kingdom && <p>Reino: {kingdom}</p>}
                {division && <p>División: {division}</p>}
                {taxClass && <p>Clase: {taxClass}</p>}
                {order && <p>Orden: {order}</p>}
                {family && <p>Familia: {family}</p>}
                {genus && <p>Género: {genus}</p>}
                {species && <p>Especie: {species}</p>}
            </div>
        );
    }
}

const conservation = (info) => {
    if (info && info.conservationStatus) {
        const { acronym, description } = info.conservationStatus;

        return (
            <div className="py-2">
                <p className="text-lg font-semibold text-gray-800">Estado de Conservación</p>
                {acronym && description && <p>{description} ({acronym})</p>}
            </div>
        )
    }
}

const extra = (info) => {
    if (info) {

        return (
            <div className="py-2">
                <p className="text-lg font-semibold text-gray-800">Información Adicional</p>
                {info.isNative ? (
                    <p>Si es un árbol nativo de la región.</p>
                ): (
                    <p>No es un árbol nativo.</p>
                )}
                {info.origin && info.origin.length > 0 && <p>Origen: {info.origin.join(", ")}.</p>}
                {info.sector && info.sector.length > 0 && <p>Sector: {info.sector.join(", ")}.</p>}
                {info.classification && info.classification.length > 0 && <p>Clasificación: {info.classification.join(", ")}.</p>}
            </div>
        )
    }
}

const annexes = (info) => {
    if (info && info.annexes) {

        return (
            <div className="py-2">
                <p className="text-lg font-semibold text-gray-800">Anexos e Investigaciones</p>
                {info.annexes.map((link, index) => (
                    <div className="py-2">
                        {/* <Frame style={{ width: '90%', height: 'auto', border: '1px solid #ddd', overflowX: 'auto'}}>
                            <iframe title={"Preview" + index} src={link} width="100%" height="400%" frameBorder="0"></iframe>
                        </Frame> */}
                        <a className="text-sm text-blue-500" href={link} target="_blank" rel="noopener noreferrer">{link}</a>

                    </div>
                ))}
            </div>
        )
    }
}


const PopupTreeCard = ({ info }) => {


    const { setReporteProblemaActivate, idArbolReporteProblema ,setDataFichaReporteProblema} = useConfiguracion(); 
    const reportarProblema = () => {
        
        console.log(info._id)

        
        setReporteProblemaActivate(true)
        
        setDataFichaReporteProblema({
            _idFicha : info._id,
            nombreCientifico : info.binomialName,
        })
        console.log(idArbolReporteProblema)

        document.getElementById('my_modal_5').showModal()
    }
    // Crea un Popup/Modal de tipo "Carta de Arbol".

    // Resto del código...
    // Crea un Popup/Modal de tipo "Carta de Arbol".

    return (
        <div class="fixed inset-0 flex items-center justify-center">
        <div class="w-full max-w-full mt-10 h-auto max-h-full overflow-auto transform flex-col text-left text-base transition md:my-8 md:max-w-2xl md:px-4 lg:max-w-4xl">

            <div class="flex h-10 w-full items-center justify-center rounded-tl-lg rounded-tr-lg bg-green-400 font-bold text-white outline-double outline-green-500">
                <p class="">Especie</p>
            </div>

            <div class="relative flex w-full items-center overflow-hidden rounded-bl-lg rounded-br-lg bg-white px-4 pb-8 pt-14 shadow-2xl outline-double outline-green-500 sm:px-6 sm:pt-8 md:p-6 lg:p-8">
                <div class="grid w-full grid-cols-1 items-start gap-x-6 gap-y-8 sm:grid-cols-12 lg:gap-x-8">
                    <div class="aspect-h-3 aspect-w-2 overflow-hidden rounded-lg bg-gray-100 sm:col-span-4 lg:col-span-5">
                            <img src={info.images[0]} alt="Imagen informativa." class="object-cover object-center" />
                            <button className="inline-flex items-center font-semibold transition-colors duration-200 text-deep-purple-accent-400 hover:text-deep-purple-800 mt-2  text-center" data-toggle="modal" data-target="#exampleModal"  onClick={() => reportarProblema()}>
                                  ¿Quieres reportar un problema?
                                <svg className="inline-block w-3 ml-2" fill="currentColor" viewBox="0 0 12 12">
                                    <path d="M9.707,5.293l-5-5A1,1,0,0,0,3.293,1.707L7.586,6,3.293,10.293a1,1,0,1,0,1.414,1.414l5-5A1,1,0,0,0,9.707,5.293Z" />
                                </svg>
                            </button>
                        </div>
                    <div class="sm:col-span-8 lg:col-span-7">
                        <h2 class="align-center text-2xl font-bold text-gray-900 sm:pr-12">{info.commonName[0]}</h2>

                        <section aria-labelledby="information-heading" class="mt-2">
                            <div class="max-h-96 overflow-y-scroll">
                                {otherNames(info)}
                                {taxonomy(info)}
                                {conservation(info)}
                                {extra(info)}
                                {annexes(info)}
                            </div>
                        </section>

                    </div>
                </div>
            </div>
        </div>
        </div>
    )
}

export default PopupTreeCard;