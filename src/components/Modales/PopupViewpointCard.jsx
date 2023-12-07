import React from 'react'
import ImageCarousel from '../carousel/ImageCarousel'

const description = (info) => {
    if (info && info.description) {
        return (
            <div className="py-2">
                <p class="mr-4 text-gray-900 text-justify">{info.description}</p>
            </div>
        )
    }
}

const otherImages = (info) => {
    return (
        <div className="py-2">
            <p className="text-lg font-semibold text-gray-800">Fotos</p>
            <div className="overflow-hidden">
                {/* <img src={image} alt={"Foto " + { index } + " del mirador"} className="object-cover object-center"></img> */}
            </div>
        </div>
    )
}

const PopupViewpointCard = ({ info }) => {
    // Crea un Popup/Modal de tipo "Carta de Mirador".

    return (
        <div class="mx-auto max-w-screen-xl">
            <div class="w-full md:max-w-2xl lg:max-w-4xl transform flex-col text-center text-base transition md:my-8 md:px-4">

                <div class="flex h-10 w-full items-center justify-center rounded-tl-lg rounded-tr-lg bg-blue-400 font-bold text-white outline-double outline-blue-500">
                    <p class="">Mirador</p>
                </div>

                <div class="relative flex w-full items-center overflow-hidden rounded-bl-lg rounded-br-lg bg-white px-4 pb-8 pt-14 shadow-2xl outline-double outline-blue-500 sm:px-6 sm:pt-8 md:p-6 lg:p-8">
                    <div class="grid w-full grid-cols-1 items-center justify-center gap-x-6 gap-y-8 sm:grid-cols-12 lg:gap-x-8">
                        <div class="sm:col-span-12 lg:col-span-7">
                            <h2 class="text-2xl font-bold text-gray-900 sm:pr-12">{info.name}</h2>
                        </div>
                        <div class="aspect-h-3 aspect-w-2 overflow-hidden rounded-lg bg-gray-100 sm:col-span-12 lg:col-span-7">
                            {/* <img src={info.images[0]} alt="Imagen informativa." class="object-cover object-center" /> */}
                            <ImageCarousel/>
                        </div>
                        <div class="sm:col-span-12 lg:col-span-7">
                            <section aria-labelledby="information-heading" class="mt-2">
                                <div class="max-h-96 overflow-y-scroll">
                                    {description(info)}
                                    {otherImages(info)}
                                </div>
                            </section>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
export default PopupViewpointCard;