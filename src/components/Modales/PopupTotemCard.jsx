import React from 'react'
import QRCode from 'qrcode.react'

const temperature = (info) => {
    if (info && info.temperature) {
        return (
            <div className="py-2">
                <p>Temperatura: {info.temperature}</p>
            </div>
        )
    }
}

const QR = (info) => {
    if (info && info.qr) {

        return (
            <div className="py-2">
                <p className="text-lg font-semibold text-gray-800">Codigo QR</p>
                <QRCode value={info.qr}/>
            </div>
        )
    }
}

const PopupTotemCard = ({ info }) => {
    // Crea un Popup/Modal de tipo "Carta de Informacion".

    return (
        <div class="w-full transform flex-col text-left text-base transition md:my-8 md:max-w-2xl md:px-4 lg:max-w-4xl">

            <div class="flex h-10 w-full items-center justify-center rounded-tl-lg rounded-tr-lg bg-yellow-400 font-bold text-white outline-double outline-yellow-500">
                <p class="">Totem</p>
            </div>

            <div class="relative flex w-full items-center overflow-hidden rounded-bl-lg rounded-br-lg bg-white px-4 pb-8 pt-14 shadow-2xl outline-double outline-yellow-500 sm:px-6 sm:pt-8 md:p-6 lg:p-8">
                <div class="grid w-full grid-cols-1 items-start gap-x-6 gap-y-8 sm:grid-cols-12 lg:gap-x-8">
                    <div class="aspect-h-3 aspect-w-2 overflow-hidden rounded-lg items-center bg-gray-100 sm:col-span-4 lg:col-span-5">
                        {QR(info)}
                    </div>
                    <div class="sm:col-span-8 lg:col-span-7">
                        <h2 class="align-center text-2xl font-bold text-gray-900 sm:pr-12">PLACEHOLDER NOMBRE</h2>

                        <section aria-labelledby="information-heading" class="mt-2">
                            <div class="max-h-96 overflow-y-scroll">
                                {temperature(info)}
                            </div>
                        </section>

                    </div>
                </div>
            </div>
        </div>
    )
}

export default PopupTotemCard;