import ReactDOM from 'react-dom/client'
import App from './App.tsx'
import './helpers/i18n.ts'
// Fuentes empaquetadas con la app (sin Google Fonts): no se filtra la IP del visitante a terceros
// y quedan disponibles sin red en la PWA. Bricolage usa wdth.css porque es el único subconjunto
// liviano con los ejes wght (200–800) y wdth (75–100) que necesita el titular condensado.
import '@fontsource-variable/bricolage-grotesque/wdth.css'
import '@fontsource/atkinson-hyperlegible/400.css'
import '@fontsource/atkinson-hyperlegible/400-italic.css'
import '@fontsource/atkinson-hyperlegible/700.css'
import '@fontsource/atkinson-hyperlegible/700-italic.css'
import './estilos.css'
import { escucharCambioDeVersion } from './helpers/recargaPorVersion.ts'
import estadisticas from './helpers/estadisticas/index.ts'

escucharCambioDeVersion();

const root = document.getElementById('root');
if (!root) throw new Error('Falta el elemento root');
ReactDOM.createRoot(root).render(<App />);
void estadisticas?.ingreso();
