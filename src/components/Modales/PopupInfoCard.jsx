import React from 'react';
import { motion } from 'framer-motion';

const description = (info) => {
    if (info && info.description) {
        return (
            <div className="py-2">
                <p className="mr-4 text-gray-900 text-justify">{info.description}</p>
            </div>
        )
    }
}

const PopupInfoCard = ({ info }) => {
    return (
        <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.8, ease: "easeInOut" }} // Aumentamos la duración y aplicamos un easing suave
        className="w-full transform flex-col text-left text-base transition relative top-20 sm:top-8 md:my-8 md:max-w-2xl md:px-4 lg:max-w-4xl mb-24 sm:mb-20 h-screen sm:h-auto sm:max-h-[calc(100%-75px)]"
        >

            <div className="flex h-10 w-10/12 mx-auto items-center justify-between rounded-tl-lg rounded-tr-lg bg-red-400 font-bold text-white outline-double outline-red-500">
                <div className="w-full text-center">
                    <p>Información</p>
                </div>
                <button  className="mr-4 focus:outline-none">
                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="feather feather-x cursor-pointer hover:text-gray-400">
                    <line x1="18" y1="6" x2="6" y2="18"></line>
                    <line x1="6" y1="6" x2="18" y2="18"></line>
                    </svg>
                </button>
            </div>

            <div className="relative flex w-10/12 mx-auto h-6/12 my-auto items-center overflow-hidden rounded-bl-lg rounded-br-lg bg-white px-4 pb-8 pt-14 shadow-2xl outline-double outline-red-500 sm:px-6 sm:pt-8 md:p-6 lg:p-8">
                <div className="grid w-full grid-cols-1 items-start gap-x-6 gap-y-8 sm:grid-cols-12 lg:gap-x-8">
                    <div className="aspect-h-3 aspect-w-2 overflow-hidden rounded-lg bg-gray-100 sm:col-span-4 lg:col-span-5">
                        <img src={info.images[0]} alt="Imagen informativa." className="object-cover object-center" />
                    </div>
                    <div className="sm:col-span-8 lg:col-span-7">
                        <h2 className="align-center text-2xl font-bold text-gray-900 sm:pr-12">{info.name}</h2>

                        <section aria-labelledby="information-heading" className="mt-2">
                            <div className="max-h-96 overflow-y-scroll">
                                {description(info)}
                            </div>
                        </section>

                    </div>
                </div>
            </div>
        </motion.div>
    )
}

export default PopupInfoCard;