import { AttributionControl, TileLayer } from 'react-leaflet';

export const CENTRO_JARDIN: [number, number] = [-39.804092305408524, -73.25013058088139];
// Token público heredado, disponible únicamente al desarrollar. Producción requiere su variable.
const TOKEN_DESARROLLO = 'pk.eyJ1IjoiYmFzdGlhbjEyMTIiLCJhIjoiY2x1MnphNXc1MHBwdzJsdGdqNGQ4OGN5byJ9.ITbzAjzDNO-bWIfyriY2Pw';
const TOKEN_MAPA = import.meta.env.VITE_MAPBOX_TOKEN || (import.meta.env.DEV ? TOKEN_DESARROLLO : '');
export const SIN_TESELAS = import.meta.env.VITE_MAPA_SIN_TESELAS === '1' || !TOKEN_MAPA;

// Mapbox y OpenStreetMap exigen su crédito a la vista; el de Leaflet es opcional y no se muestra.
const enlace = (url: string, nombre: string) => `© <a href="${url}" target="_blank" rel="noopener noreferrer">${nombre}</a>`;
const CREDITOS = `${enlace('https://www.mapbox.com/about/maps/', 'Mapbox')} ${enlace('https://www.openstreetmap.org/copyright', 'OpenStreetMap')}`;

/**
 * Mapa base de Mapbox con sus créditos, compartido por el mapa principal y el de las rutas. Sin token
 * no se dibuja. El <MapContainer> va con `attributionControl={false}`: los créditos los pone esta capa.
 */
export default function CapaBase() {
  if (SIN_TESELAS) return null;
  return (
    <>
      <AttributionControl prefix={false} />
      <TileLayer
        url={`https://api.mapbox.com/styles/v1/mapbox/streets-v12/tiles/{z}/{x}/{y}?access_token=${encodeURIComponent(TOKEN_MAPA)}`}
        attribution={CREDITOS}
        maxZoom={20}
        tileSize={512}
        zoomOffset={-1}
      />
    </>
  );
}
