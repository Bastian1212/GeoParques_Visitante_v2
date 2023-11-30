import React from 'react'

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
    if (info && info.images) {

        if (info.images.length > 2) {

            const otherImages = info.images.slice(1);

            return (
                <div className="py-2">
                    <p className="text-lg font-semibold text-gray-800">Fotos</p>
                    {otherImages.map((image, index) => (
                        <div className="overflow-hidden">
                            <img src={image} alt={"Foto " + { index } + " del mirador"} className="object-cover object-center"></img>
                        </div>
                    ))}
                </div>
            )

        }
    }
}

const PopupViewpointCard = ({ info }) => {
    // Crea un Popup/Modal de tipo "Carta de Mirador".

    return (
        <div class="w-full transform flex-col text-left text-base transition md:my-8 md:max-w-2xl md:px-4 lg:max-w-4xl">

            <div class="flex h-10 w-full items-center justify-center rounded-tl-lg rounded-tr-lg bg-blue-400 font-bold text-white outline-double outline-blue-500">
                <p class="">Mirador</p>
            </div>

            <div class="relative flex w-full items-center overflow-hidden rounded-bl-lg rounded-br-lg bg-white px-4 pb-8 pt-14 shadow-2xl outline-double outline-blue-500 sm:px-6 sm:pt-8 md:p-6 lg:p-8">
                <div class="grid w-full grid-cols-1 items-start gap-x-6 gap-y-8 sm:grid-cols-12 lg:gap-x-8">
                    <div class="aspect-h-3 aspect-w-2 overflow-hidden rounded-lg bg-gray-100 sm:col-span-4 lg:col-span-5">
                        <img src={info.images[0]} alt="Imagen informativa." class="object-cover object-center" />
                    </div>
                    <div class="sm:col-span-8 lg:col-span-7">
                        <h2 class="align-center text-2xl font-bold text-gray-900 sm:pr-12">{info.name}</h2>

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
    )
}

export default PopupViewpointCard;