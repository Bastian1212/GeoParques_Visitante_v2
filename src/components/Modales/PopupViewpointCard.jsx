import React from 'react'
import ImageCarousel from '../carousel/ImageCarousel'

const description = (info) => {
    if (info && info.description) {
        const paragraphs = info.description.split('\n');
        return (
            <div className="py-2 overflow-y-auto max-h-60">
                {paragraphs.map((paragraph, index) => (
                    <p key={index} className="mb-4 text-gray-900 text-justify">{paragraph}</p>
                ))}
            </div>
        )
    }
}

const PopupViewpointCard = ({ info }) => {
    return (
        <div className="mx-auto max-w-screen-xl overflow-y-auto max-h-screen">
            <div className="w-full md:max-w-2xl lg:max-w-4xl transform flex-col text-center text-base transition md:my-8 md:px-4">

                <div className="flex h-10 w-full items-center justify-center rounded-tl-lg rounded-tr-lg bg-blue-400 font-bold text-white outline-double outline-blue-500">
                    <p className="">Mirador</p>
                </div>

                <div className="relative flex w-full items-center overflow-hidden rounded-bl-lg rounded-br-lg bg-white px-4 pb-8 pt-14 shadow-2xl outline-double outline-blue-500 sm:px-6 sm:pt-8 md:p-6 lg:p-8">
                    <div className="grid w-full grid-cols-1 items-center justify-center gap-x-6 gap-y-8 sm:grid-cols-12 lg:gap-x-8">
                        <div className="sm:col-span-12 lg:col-span-5">
                            <h2 className="text-2xl font-bold text-gray-900 sm:pr-12">{info.name}</h2>
                            <hr className="my-4" />
                            <section aria-labelledby="information-heading" className="mt-2 overflow-y-auto max-h-60">
                                {description(info)}
                            </section>
                        </div>
                        <div className="aspect-h-3 aspect-w-2 overflow-hidden rounded-lg sm:col-span-12 lg:col-span-7">
                            <ImageCarousel images={info.images}/>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
export default PopupViewpointCard;