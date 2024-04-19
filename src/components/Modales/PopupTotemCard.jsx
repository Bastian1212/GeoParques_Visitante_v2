import React, {useEffect} from 'react'
import  useTotem  from '../../hooks/totem/useTotem';
import { motion } from 'framer-motion';
import ImageCarousel from '../carousel/ImageCarousel';
const PopupTotemCard = ({ info }) => {
    const { getSenderoAsociado ,  senderoData} = useTotem();
    
    useEffect(() => {
        const fetchData = async () => {
            try {
                await getSenderoAsociado(info._idTrials);
                console.log(info._idTrials);
            } catch (error) {
                console.error(error);
            }
        };
    
        fetchData();
    }, []); 

    return (
        <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, ease: "easeInOut" }}
            className="fixed inset-0 flex items-center justify-center pb-20 md:pb-0"
        >
        <div className="fixed inset-0 flex items-center justify-center pb-20 md:pb-0">
            <div className="flex flex-col w-full max-w-full mt-10 h-auto max-h-full overflow-auto transform text-left text-base transition md:my-8 md:max-w-2xl   md:px-4  xl:max-w-4xl">
                <div className="flex h-10 w-full items-center justify-center rounded-tl-lg rounded-tr-lg bg-yellow-400 font-bold text-white text-xs sm:text-sm md:text-base">
                <div className="w-full text-center">
                            <p>Totem</p>
                        </div>
                        <button  className="mr-4 focus:outline-none">
                            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="feather feather-x cursor-pointer hover:text-gray-400">
                                <line x1="18" y1="6" x2="6" y2="18"></line>
                                <line x1="6" y1="6" x2="18" y2="18"></line>
                            </svg>
                        </button>
                </div>
                <div className=" relative  items-center overflow-hidden overflow-y-auto max-h-screen md:max-h-96  ">
                    <div className="relative flex w-full items-center overflow-hidden rounded-bl-lg rounded-br-lg bg-white px-4 pb-8 pt-14 shadow-2xl outline-doublesm:px-6 sm:pt-8 md:p-6 lg:p-8">
                        <div className="grid w-full grid-cols-1 items-center justify-center gap-x-6 gap-y-8 sm:grid-cols-12 lg:gap-x-8">
                            <div className="aspect-w-2 aspect-h-3 md:top-0 overflow-hidden rounded-lg bg-gray-100 sm:col-span-4 lg:col-span-5 lg:mt-[-50px] xl:mt-[-390px]">
                            <ImageCarousel images={info.images}/>
                            </div>
                            <div className="sm:col-span-8 lg:col-span-7">
                                <h2 className="text-2xl font-bold text-gray-900 sm:pr-12">{info.name}</h2>
                                <section aria-labelledby="information-heading" className="mt-2">
                                    {info.description && (
                                        <div className="py-2">
                                            <p className="text-md text-gray-800 text-justify">{info.description}</p>
                                        </div>
                                    )}
                                    <hr className="my-4" />
                                    <h3 className="mt-4 text-xl font-bold text-gray-900">Sendero Asociado</h3>
                                    {senderoData && (
                                        <>
                                            <h4 className="mt-2 text-lg text-gray-700">{senderoData.name}</h4>
                                            <p className="mt-2 text-sm text-gray-500">
                                                Dificultad: {senderoData.difficulty} | Distancia: {senderoData.distance.value} {senderoData.distance.unit} | Duración: {senderoData.duration.value} {senderoData.duration.unit}
                                            </p>
                                            <hr className="my-4" />
                                            <h3 className="mt-4 text-xl font-bold text-gray-900">Historia</h3>
                                            <p className="mt-4 text-gray-700 text-justify">{senderoData.description}</p>
                                        </>
                                    )}
                                </section>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>

        </motion.div>
    );
}

export default PopupTotemCard;