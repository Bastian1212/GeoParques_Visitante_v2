import React, {useEffect} from 'react'
import  useTotem  from '../../hooks/totem/useTotem';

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
    <div className="fixed inset-0 z-50 overflow-y-auto md:pb-0">
        <div className="flex items-center justify-center min-h-screen px-4 text-center">
            <div
                className="inline-block w-full max-w-4xl my-8 overflow-hidden text-left align-middle transition-all transform bg-white shadow-xl rounded-2xl max-h-1/2 md:max-h-3/4"
            >
                <div className="sticky top-0 z-10 flex h-10 w-full items-center justify-center rounded-tl-lg rounded-tr-lg bg-yellow-400 font-bold text-white text-xs sm:text-sm md:text-base">
                    Totem
                </div>
                <div className="overflow-y-auto">
                    <div className="flex justify-center">
                        <div className="w-full max-w-2xl mx-auto bg-white rounded-b-lg">
                            <div className="grid w-full grid-cols-1 items-start gap-x-6 gap-y-8 p-4 sm:grid-cols-12 lg:gap-x-8">
                                <div className="aspect-w-2 aspect-h-3 overflow-hidden rounded-lg bg-gray-100 sm:col-span-4 lg:col-span-5">
                                    <img
                                        src={info.images[0]}
                                        alt="Imagen informativa"
                                        className="object-cover object-center"
                                    />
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
        </div>
    </div>
);
}

export default PopupTotemCard;