import React, { useEffect } from 'react';
import Header from "./components/Header"



import {BrowserRouter, Routes, Route} from 'react-router-dom'

import Prueba from './components/carousel/Prueba'

import PaginaRegistro from './pages/PaginaRegistro'
import PaginaLogin from './pages/PaginaLogin'

import LayoutsPrincipal from './layouts/LayoutsPrincipal'
import PaginaIncial from './pages/PaginaIncial'
import PaginaMapa from './pages/PaginaMapa'
import PaginaTodasEspecies from './pages/PaginaTodasEspecies'
import PaginaSugerencias from './pages/PaginaSugerencias'
import PaginaQR from './pages/PaginaQR'

import PaginaAgendarVisita from './pages/PaginaAgendarVisita'
import Post from './components/post/Post'

import PaginaPrueba from './components/QR/PaginaPrueba'





import { FichaInformativaProvider } from './context/fichaInformativa/FichaInformativaProvider'
import { ArbolesProvider } from './context/arboles/ArbolesProvaider'

import { FichaArbolProvider } from './context/fichaArboles/FichaArbolProvider'
import { ConfiguracionProvaider } from './context/configuracion/ConfiguracionProvaider'
import { MiradorProvider } from './context/mirador/MiradorProvaider'
import { TotemProvider } from './context/totem/TotemProvaider'
import { EventosProvaider } from './context/eventos/EventosProvaider'
import { SistemaTrackProvider } from './context/sistemaTrack/SistemaTrackProvaider'

const App = () => {
  
  useEffect(() => {
    Notification.requestPermission().then(function(result) {
      if (result === 'granted') {
        navigator.serviceWorker.ready.then(function(registration) {
          registration.showNotification('¡Hola mundo!', {
            body: 'Aquí va el cuerpo de la notificación',
            icon: '../public/splash_screens/icon.png',
            vibrate: [200, 100, 200, 100, 200, 100, 200],
            tag: 'tag-de-notificacion'
          });
        });
      }
    });
  }, []);
  
  return (
    <BrowserRouter>
     <SistemaTrackProvider>
      <FichaInformativaProvider>
        <ArbolesProvider>
          <FichaArbolProvider>
            <ConfiguracionProvaider>
              <MiradorProvider>
                <TotemProvider>
                  <EventosProvaider>

     
                 
                    <Routes>
                        <Route path='/' element={<LayoutsPrincipal/>}>
                          <Route index element={<PaginaIncial />} />
                          <Route path='inicio-de-sesion' element={<PaginaLogin />} />
                          <Route path='registro' element={<PaginaRegistro />} />

                       

                          <Route path="mapa" element={<PaginaMapa />}>
                            <Route index element={<PaginaMapa/>} />
                            <Route path="ficha-arbol/:id" element={<PaginaMapa />} />
   
                          </Route>

                          
                      
                          <Route path='especies' element={<PaginaTodasEspecies />} />
                          <Route path='sugerencias' element={<PaginaSugerencias />} />
                          <Route path='qr' element={<PaginaQR />} />
                          {/* <Route path='qrscan' element={<QrScan />} /> */}
                          

                          <Route path='agendar-visita' element={<PaginaAgendarVisita />} />
                          <Route path='pruebaqr' element={<PaginaPrueba />} />


                          <Route path="geo-blog" element={<Post />} > 
                            <Route index element={<Post />} />
                            <Route path=":id" element={<Post />} />

                          </Route>

                        </Route>
                    </Routes>
                    </EventosProvaider>
                </TotemProvider>
              </MiradorProvider>
              </ConfiguracionProvaider>
          </FichaArbolProvider>
        </ArbolesProvider>
      </FichaInformativaProvider>
      </SistemaTrackProvider>
    </BrowserRouter>
  )
}

export default  App