import React from 'react'
import ImageCarousel from '../carousel/ImageCarousel'
import { motion } from 'framer-motion';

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
        <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.8, ease: "easeInOut" }} // Aumentamos la duración y aplicamos un easing suave
        className="fixed inset-0 flex items-center justify-center pb-20 md:pb-0 "
        >
            <div className="fixed inset-0 flex items-center justify-center pb-20 md:pb-0">
                <div className="flex flex-col w-full max-w-full mt-10 h-auto max-h-full overflow-auto transform text-left text-base transition md:my-8 md:max-w-2xl md:px-4 lg:max-w-4xl">

                    <div className="flex h-10 w-full items-center justify-center rounded-tl-lg rounded-tr-lg bg-blue-400 font-bold text-white outline-double outline-blue-500">
                    <div className="w-full text-center">
                            <p>Mirador</p>
                        </div>
                        <button  className="mr-4 focus:outline-none">
                            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="feather feather-x cursor-pointer hover:text-gray-400">
                                <line x1="18" y1="6" x2="6" y2="18"></line>
                                <line x1="6" y1="6" x2="18" y2="18"></line>
                            </svg>
                        </button>
                    </div>
                    <div  className="overflow-y-auto" >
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
            </div>
        </motion.div>
    )
}
export default PopupViewpointCard;