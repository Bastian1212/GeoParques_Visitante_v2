import React from 'react'
import jardin from '../../assets/jardin1.jpg'
import { Link } from 'react-router-dom'
const PaginaConstruccion = () => {
  return (
    <>
        <div className="flex h-screen flex-col bg-white">
            <img
                src={jardin}
                alt=""
                className="h-64 w-full object-cover"
            />

            <div className="flex flex-1 items-center justify-center">
                <div className="mx-auto max-w-xl px-4 py-8 text-center">
                <h1 className="text-2xl font-bold tracking-tight text-gray-900 sm:text-4xl">
                    Esta página está en construcción
                </h1>

                <p className="mt-4 text-gray-500">
                Estamos trabajando para subir el nivel de experiencia de GeoParques.
                </p>

               
                <Link to="/mapa" className="mt-6 inline-block rounded bg-green-500 px-5 py-3 text-sm font-medium text-white hover:text-green-600 focus:outline-none focus:ring">
                    Mapa
                </Link>
                </div>
            </div>
        </div>
    </>
  )
}

export default PaginaConstruccion