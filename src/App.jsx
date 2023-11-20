import { useState } from 'react'
import Header from "./components/Header"



import {BrowserRouter, Routes, Route} from 'react-router-dom'


import Prueba from './components/carousel/Prueba'

import LayoutsPrincipal from './layouts/LayoutsPrincipal'
import PaginaIncial from './pages/PaginaIncial'
import PaginaMapa from './pages/PaginaMapa'
import PaginaTodasEspecies from './pages/PaginaTodasEspecies'
import PaginaSugerencias from './pages/PaginaSugerencias'


import { FichaInformativaProvider } from './context/fichaInformativa/FichaInformativaProvider'
import { ArbolesProvider } from './context/Arboles/ArbolesProvaider'


const App = () => {
  return (
    <BrowserRouter>
      <FichaInformativaProvider>
        <ArbolesProvider>
          <Routes>
              <Route path='/' element={<LayoutsPrincipal/>}>
                <Route index element={<PaginaIncial />} />
                <Route path="mapa" element={<PaginaMapa/>} />
                <Route path='especies' element={<PaginaTodasEspecies />} />
                <Route path='sugerencias' element={<PaginaSugerencias />} />
              </Route>
          </Routes>
        </ArbolesProvider>
      </FichaInformativaProvider>
    </BrowserRouter>
  )
}

export default  App