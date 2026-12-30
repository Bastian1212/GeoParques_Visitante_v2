import { lazy, Suspense } from 'react';
import { BrowserRouter, Navigate, Routes, Route } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import LimiteErrores from './components/LimiteErrores';
import LayoutsPrincipal from './layouts/LayoutsPrincipal';
import PaginaIncial from './pages/PaginaIncial';
import { FichaInformativaProvider } from './context/fichaInformativa/FichaInformativaProvider';
import { ArbolesProvider } from './context/arboles/ArbolesProvaider';
import { FichaArbolProvider } from './context/fichaArboles/FichaArbolProvider';
import { ConfiguracionProvaider } from './context/configuracion/ConfiguracionProvaider';
import { MiradorProvider } from './context/mirador/MiradorProvaider';
import { TotemProvider } from './context/totem/TotemProvaider';
import { EventosProvaider } from './context/eventos/EventosProvaider';
import { SistemaTrackProvider } from './context/sistemaTrack/SistemaTrackProvaider';

const PaginaMapa = lazy(() => import('./pages/PaginaMapa'));
const PaginaTodasEspecies = lazy(() => import('./pages/PaginaTodasEspecies'));
const PaginaQR = lazy(() => import('./pages/PaginaQR'));
const PaginaSugerencias = lazy(() => import('./pages/PaginaSugerencias'));
const PaginaAgendarVisita = lazy(() => import('./pages/PaginaAgendarVisita'));
const PaginaLogin = lazy(() => import('./pages/PaginaLogin'));
const PaginaRegistro = lazy(() => import('./pages/PaginaRegistro'));
const Post = lazy(() => import('./components/post/Post'));
const PaginaHistoria = lazy(() => import('./pages/PaginaHistoria'));
const PaginaRutas = lazy(() => import('./pages/PaginaRutas'));
const PaginaRuta = lazy(() => import('./pages/PaginaRuta'));

function Pantallas() {
  const { t } = useTranslation();
  return <LimiteErrores><Suspense fallback={<p role="status" className="grid min-h-screen place-items-center bg-liquen text-bosque-900">{t('app.general.cargando')}</p>}>
    <Routes>
      <Route path="/" element={<LayoutsPrincipal />}>
        <Route index element={<PaginaIncial />} />
        <Route path="mapa" element={<PaginaMapa />} />
        <Route path="mapa/ficha-arbol/:id" element={<PaginaMapa />} />
        <Route path="especies" element={<PaginaTodasEspecies />} />
        <Route path="qr" element={<PaginaQR />} />
        <Route path="historia" element={<PaginaHistoria />} />
        <Route path="rutas" element={<PaginaRutas />} />
        <Route path="rutas/:id" element={<PaginaRuta />} />
        <Route path="pruebaqr" element={<Navigate to="/qr" replace />} />
        <Route path="sugerencias" element={<PaginaSugerencias />} />
        <Route path="agendar-visita" element={<PaginaAgendarVisita />} />
        <Route path="inicio-de-sesion" element={<PaginaLogin />} />
        <Route path="registro" element={<PaginaRegistro />} />
        <Route path="geo-blog/:id?" element={<Post />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  </Suspense></LimiteErrores>;
}

export default function App() {
  return <BrowserRouter><SistemaTrackProvider><FichaInformativaProvider><ArbolesProvider><FichaArbolProvider><ConfiguracionProvaider><MiradorProvider><TotemProvider><EventosProvaider><Pantallas /></EventosProvaider></TotemProvider></MiradorProvider></ConfiguracionProvaider></FichaArbolProvider></ArbolesProvider></FichaInformativaProvider></SistemaTrackProvider></BrowserRouter>;
}
