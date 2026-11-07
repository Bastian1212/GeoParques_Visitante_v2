import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './helpers/i18n.js'
// Fuentes empaquetadas con la app (sin Google Fonts): no se filtra la IP del visitante a terceros
// y quedan disponibles sin red en la PWA. Bricolage usa wdth.css porque es el único subconjunto
// liviano con los ejes wght (200–800) y wdth (75–100) que necesita el titular condensado.
import '@fontsource-variable/bricolage-grotesque/wdth.css'
import '@fontsource/atkinson-hyperlegible/400.css'
import '@fontsource/atkinson-hyperlegible/400-italic.css'
import '@fontsource/atkinson-hyperlegible/700.css'
import '@fontsource/atkinson-hyperlegible/700-italic.css'
import '../scss/style.scss'
import { ThemeProvider } from "@material-tailwind/react";




ReactDOM.createRoot(document.getElementById('root')).render(
  // <React.StrictMode>
    <ThemeProvider>
         <App />
    </ThemeProvider>
  
  // {/* </React.StrictMode>, */}
)


if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js')
      .then(registration => {
        console.log('SW registered: ', registration);
      })
      .catch(registrationError => {
        console.log('SW registration failed: ', registrationError);
      });
  });
}
