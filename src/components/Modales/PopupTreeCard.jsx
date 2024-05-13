import React from 'react'
import { motion } from 'framer-motion';
import useConfiguracion from '../../hooks/configuracion/useConfiguracion'
import { useTranslation } from 'react-i18next';



    


const PopupTreeCard = ({ info }) => {


    const { t } = useTranslation();
    const textoFichaArbol = t('textoFichaArbol', { returnObjects: true });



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




    const otherNames = (info) => {

        const count = info.commonName.length

        if (count == 2) {
            return (
                <div className="py-2">
                    <p class="mr-4 text-gray-900 text-justify">{textoFichaArbol.otherNames.texto} {info.commonName[1]}.</p>
                </div>
            )
        }

        if (count > 2) {
            const lastName = info.commonName[count - 1];
            const middleNames = info.commonName.slice(1, count - 1).join(", ")

            return (
                <div className="py-2">
                    <p className="mr-4 text-gray-900 text-justify">{textoFichaArbol.otherNames.texto} {middleNames} {textoFichaArbol.otherNames.texto2} {lastName}.</p>
                </div>
            )
        }
    }

    const taxonomy = (info) => {
        if (info && info.taxonomy) {
            const { kingdom, division, class: taxClass, order, family, genus, species } = info.taxonomy;

            return (
                <div className=" py-2">
                    <h2 className="text-lg font-semibold text-gray-800 mb-1">{textoFichaArbol.taxonomy.titulo}</h2>
                    <div className="pl-4" style={{ listStyleType: "'• '" }}>
                    {kingdom && <p style={{ display: "list-item" }}> {textoFichaArbol.taxonomy.kingdom}: {kingdom}</p>}
                    {division && <p style={{ display: "list-item" }}>{textoFichaArbol.taxonomy.division}: {division}</p>}
                    {taxClass && <p style={{ display: "list-item" }}>{textoFichaArbol.taxonomy.taxClass}: {taxClass}</p>}
                    {order && <p style={{ display: "list-item" }}>{textoFichaArbol.taxonomy.order}: {order}</p>}
                    {family && <p style={{ display: "list-item" }}>{textoFichaArbol.taxonomy.family}: {family}</p>}
                    {genus && <p style={{ display: "list-item" }}>{textoFichaArbol.taxonomy.genus}: {genus}</p>}
                    {species && <p style={{ display: "list-item" }}>{textoFichaArbol.taxonomy.species}: {species}</p>}
                    </div>
                </div>
            );
        }
    }

    const conservation = (info) => {
        if (info && info.conservationStatus) {
            const { acronym, description } = info.conservationStatus;

            return (
                <div className="py-2">
                    <p className="text-lg font-semibold text-gray-800 mb-1">{textoFichaArbol.conservation.titulo}</p>
                    <div className="pl-4" style={{ listStyleType: "'• '" }}>
                        {acronym && description && (
                            <p style={{ display: "list-item" }}>{description} ({acronym})</p>
                        )}
                    </div>
                </div>
            );
            
            
        }
    }

    const extra = (info) => {
        if (info) {

            return (
                <div className="py-2">
                    <p className="text-lg font-semibold text-gray-800 mb-1">{textoFichaArbol.extra.titulo}</p>
                    <div className="pl-4" style={{ listStyleType: "'• '" }}>
                        {info.isNative ? (
                            <p style={{ display: "list-item" }}>{textoFichaArbol.extra.nativo}</p>
                        ) : (
                            <p style={{ display: "list-item" }}>{textoFichaArbol.extra.noNativo}</p>
                        )}
                        {info.origin && info.origin.length > 0 && <p style={{ display: "list-item" }}>{textoFichaArbol.extra.origen}: {info.origin.join(", ")}.</p>}
                        {info.sector && info.sector.length > 0 && <p style={{ display: "list-item" }}>{textoFichaArbol.extra.sector}: {info.sector.join(", ")}.</p>}
                        {info.classification && info.classification.length > 0 && <p style={{ display: "list-item" }}>{textoFichaArbol.extra.clasificacion}: {info.classification.join(", ")}.</p>}
                    </div>
                </div>
            );
        }
    }

   const annexes = (info) => {
    if (info && info.annexes) {
        return (
            <div className="py-2">
                <p className="text-lg font-semibold text-gray-800 mb-1">{textoFichaArbol.annexes.titulo}</p>
                <div className="pl-4" style={{ listStyleType: "'• '" }}>
                    {info.annexes.map((link, index) => {
                        const url = new URL(link);
                        const domain = url.hostname;
                        return (
                            <div key={index} className="py-1" style={{ display: "list-item" }}>
                                <a className="text-sm text-blue-500 overflow-hidden overflow-ellipsis whitespace-nowrap max-w-[200px]" href={link} target="_blank" rel="noopener noreferrer" title={link}>{domain}</a>
                            </div>
                        );
                    })}
                </div>
            </div>
        );
    }
}



    return (
        <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, ease: "easeInOut" }}
            className="fixed inset-0 flex items-center justify-center pb-20 md:pb-0"
        >
            <div className="fixed inset-0 flex items-center justify-center pb-20 md:pb-0">
                <div className="flex flex-col w-full max-w-full mt-10 h-auto max-h-full overflow-auto transform text-left text-base transition md:my-8 md:max-w-2xl md:px-4 lg:max-w-4xl">
        
                <div className="flex h-10 w-full items-center justify-between rounded-tl-lg rounded-tr-lg bg-green-400 font-bold text-white outline-double outline-green-500  ">
                        <div className="w-full text-center">
                            <p>{textoFichaArbol.titulo}</p>
                        </div>
                        <button  className="mr-4 focus:outline-none">
                            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="feather feather-x cursor-pointer hover:text-gray-400">
                                <line x1="18" y1="6" x2="6" y2="18"></line>
                                <line x1="6" y1="6" x2="18" y2="18"></line>
                            </svg>
                        </button>
                    </div>
                    <div className="relative flex w-full items-center overflow-hidden rounded-bl-lg rounded-br-lg bg-white px-4 pb-8 pt-14 shadow-2xl outline-double outline-green-500 sm:px-6 sm:pt-8 md:p-6 lg:p-8 overflow-y-auto  ">
                        <div className="grid w-full grid-cols-1 items-start gap-x-6 gap-y-8 sm:grid-cols-12 lg:gap-x-8">
                           <div className="aspect-h-3 aspect-w-2 overflow-hidden rounded-lg sm:col-span-4 lg:col-span-5 mt-4 sm:mt-0 pt-4 lg:max-h-[500px] lg:object-cover">
                                <img src={info.images[0]} alt="Imagen informativa." className="object-cover object-center rounded-lg mt-12 sm:mt-0 max-h-96 lg:h-full" />
                                <button className="inline-flex items-center font-semibold transition-colors duration-200 text-deep-purple-accent-400 hover:text-deep-purple-800 mt-2  text-center" data-toggle="modal" data-target="#exampleModal"  onClick={() => reportarProblema()}>
                                    {textoFichaArbol.texto}
                                    <svg className="inline-block w-3 ml-2" fill="currentColor" viewBox="0 0 12 12">
                                        <path d="M9.707,5.293l-5-5A1,1,0,0,0,3.293,1.707L7.586,6,3.293,10.293a1,1,0,1,0,1.414,1.414l5-5A1,1,0,0,0,9.707,5.293Z" />
                                    </svg>
                                </button>
                            </div>
                            <div className="sm:col-span-8 lg:col-span-7">
                                <h2 className="align-center text-2xl font-bold text-gray-900 sm:pr-12">{info.commonName[0]}</h2>
        
                                <section aria-labelledby="information-heading" className="mt-2">
                                    <div class="max-h-96 ">
                                        
                                        {otherNames(info)}
                                        <hr className="my-4" />
                                        {taxonomy(info)}
                                        <hr className="my-4" />
                                        {conservation(info)}
                                        <hr className="my-4" />
                                        {extra(info)}
                                        <hr className="my-4" />
                                        {annexes(info)}
                                    
                                    </div>
                                </section>
        
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </motion.div>
    )
}

export default PopupTreeCard;