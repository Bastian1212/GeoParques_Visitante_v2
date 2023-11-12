import React from 'react'

const TarjetaA = () => {
  return (
    <>
        <div className="h-full flex">
            <div class="p-12   bg-white flex flex-col items-start rounded-lg shadow-md">
            <span class="inline-block py-1 px-2 rounded bg-green-50 text-green-500 text-xs font-medium tracking-widest">IMPORTANTE</span>
            <h2 class="sm:text-3xl text-2xl title-font font-medium text-gray-900 mt-4 mb-4">Tesoros Botánicos en Valdivia: El Jardín Botánico de la UACh</h2>
            <p class="leading-relaxed mb-8 text-justify">El Jardín Botánico de la Universidad Austral de Chile se encuentra en Valdivia y fue fundado en 1958. Alberga una variedad de plantas nativas y exóticas, promoviendo la conservación y la investigación botánica. Ofrece programas educativos y está abierto al público para visitas turísticas. Para obtener información actualizada, consulta el sitio web de la universidad o comunícate directamente con el jardín.</p>
            <div class="flex items-center flex-wrap pb-4 mb-4 border-b-2 border-gray-100 mt-auto w-full">
            <a class="text-green-500 inline-flex items-center">Learn More
                <svg class="w-4 h-4 ml-2" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round">
                <path d="M5 12h14"></path>
                <path d="M12 5l7 7-7 7"></path>
                </svg>
            </a>
            <span class="text-gray-400 mr-3 inline-flex items-center ml-auto leading-none text-sm pr-3 py-1 border-r-2 border-gray-200">
                <svg class="w-4 h-4 mr-1" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24">
                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                <circle cx="12" cy="12" r="3"></circle>
                </svg>1.2K
            </span>
            <span class="text-gray-400 inline-flex items-center leading-none text-sm">
                <svg class="w-4 h-4 mr-1" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24">
                <path d="M21 11.5a8.38 8.38 0 01-.9 3.8 8.5 8.5 0 01-7.6 4.7 8.38 8.38 0 01-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 01-.9-3.8 8.5 8.5 0 014.7-7.6 8.38 8.38 0 013.8-.9h.5a8.48 8.48 0 018 8v.5z"></path>
                </svg>6
            </span>
            </div>
            </div>

          </div>
    </>
  )
}

export default TarjetaA