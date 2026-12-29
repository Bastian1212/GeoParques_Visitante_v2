import { useTranslation } from 'react-i18next';
import Traza from '../contenidoPaginaInicial/sendero/Traza';
import Revelar from '../movimiento/Revelar';

// Silueta de un solo color del logo (la misma del ícono de Safari). Se usa como máscara: toma el
// color del texto, sin fondo, en vez del PNG de color que trae un cuadrado blanco.
const SILUETA_LOGO = 'url(/safari-pinned-tab.svg) center / contain no-repeat';

const CREDITOS = [
  { clave: 'app.inicio.pieProyecto', sitio: 'robleaustral.cl' },
  { clave: 'app.inicio.pieDesarrollo', sitio: 'villanueva-dev.com' },
] as const;

/** Final de Inicio: el sendero da la vuelta al logo. Va dentro de `.sendero`, que es quien lo dibuja. */
export default function Footer() {
  const { t } = useTranslation();
  return (
    <footer className="sd-pie">
      <Traza />
      <span role="img" aria-label="GeoParques" className="sd-pie-logo" style={{ mask: SILUETA_LOGO, WebkitMask: SILUETA_LOGO }} />
      <Revelar className="sd-creditos">
        {CREDITOS.map(({ clave, sitio }) => <p key={sitio}>{t(clave)} <a href={`https://${sitio}/`} target="_blank" rel="noopener noreferrer" translate="no" className="mov-enlace">{sitio}</a></p>)}
      </Revelar>
    </footer>
  );
}
