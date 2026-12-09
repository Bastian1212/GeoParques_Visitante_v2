import { useEffect, useMemo } from 'react';
import { divIcon, latLngBounds, type PointExpression } from 'leaflet';
import { Circle, CircleMarker, MapContainer, Marker, Polyline, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import type { GPSPosition, Position } from '../../types.ts';
import CapaBase, { CENTRO_JARDIN } from '../Mapa/CapaBase';
import { protegerDesmontajeMapa } from '../Mapa/protegerDesmontaje';
import { partirTrazado, puntoEnAvance, type RutaPreparada } from '../../helpers/rutas/progreso.ts';

interface Props {
  preparada: RutaPreparada;
  /** Metros ya caminados: se dibujan en verde sólido y lo que falta, punteado. */
  avanceM?: number;
  visitadas?: ReadonlySet<string>;
  proximaId?: string | null;
  posicion?: GPSPosition | null;
  /** Con el visitante fuera del sendero, una línea le muestra por dónde volver. */
  fueraDeRuta?: boolean;
  /** Espacio que tapan las tarjetas encima del mapa: [arriba, abajo] en píxeles. */
  margen?: [number, number];
  className?: string;
}

const VERDE = '#245C42';
const VERDE_CLARO = '#3C7D5C';

// Los números de las paradas los lee el lector de pantalla en la lista; en el mapa son dibujo.
function iconoParada(numero: number, estado: 'visitada' | 'proxima' | 'pendiente') {
  const clases = {
    visitada: 'bg-bosque-700 text-white border-bosque-700',
    proxima: 'bg-white text-bosque-700 border-bosque-700 border-[3px] scale-115 shadow-flotante',
    pendiente: 'bg-white text-bosque-700 border-bosque-700',
  }[estado];
  return divIcon({
    className: '',
    iconSize: [28, 28],
    iconAnchor: [14, 14],
    html: `<span aria-hidden="true" class="grid h-7 w-7 place-items-center rounded-full border-2 text-xs font-bold ${clases}">${estado === 'visitada' ? '✓' : numero}</span>`,
  });
}

function Encuadre({ trazado, margen }: { trazado: Position[]; margen: [number, number] }) {
  const mapa = useMap();
  useEffect(() => { protegerDesmontajeMapa(mapa); }, [mapa]);
  const [arriba, abajo] = margen;
  useEffect(() => {
    if (trazado.length < 2) return undefined;
    const izquierda: PointExpression = [28, arriba + 24];
    const derecha: PointExpression = [28, abajo + 24];
    const limites = latLngBounds(trazado.map(({ lat, lng }) => [lat, lng]));
    const encuadrar = () => {
      mapa.invalidateSize({ animate: false });
      mapa.fitBounds(limites, { paddingTopLeft: izquierda, paddingBottomRight: derecha, maxZoom: 19, animate: false });
    };
    encuadrar();
    // El contenedor puede tomar su tamaño final después de montarse (transición de página,
    // rotación del teléfono): se vuelve a encuadrar cada vez que cambia.
    const observador = new ResizeObserver(encuadrar);
    observador.observe(mapa.getContainer());
    return () => observador.disconnect();
  }, [mapa, trazado, arriba, abajo]);
  return null;
}

/** Mapa de una ruta: el sendero, sus paradas numeradas y, durante el recorrido, el visitante. */
export default function MapaRuta({ preparada, avanceM = 0, visitadas, proximaId = null, posicion = null, fueraDeRuta = false, margen = [0, 0], className = '' }: Props) {
  const { ruta } = preparada;
  const { hecho, porHacer } = useMemo(() => partirTrazado(preparada, avanceM), [preparada, avanceM]);
  const iconos = useMemo(() => ruta.paradas.map((parada, i) => {
    const estado = visitadas?.has(parada.id) ? 'visitada' : parada.id === proximaId ? 'proxima' : 'pendiente';
    return iconoParada(i + 1, estado);
  }), [ruta.paradas, visitadas, proximaId]);
  const recorriendo = Boolean(visitadas);
  const regreso = fueraDeRuta && posicion ? puntoEnAvance(preparada, avanceM) : null;

  return (
    <MapContainer center={CENTRO_JARDIN} zoom={17} minZoom={14} zoomSnap={0.25} zoomControl={false} className={`bg-musgo ${className}`} style={{ background: '#E6F0E7' }}>
      <CapaBase />
      <Encuadre trazado={ruta.trazado} margen={margen} />
      {recorriendo ? (
        <>
          {porHacer.length > 1 && <Polyline positions={porHacer} interactive={false} pathOptions={{ color: VERDE_CLARO, weight: 4, dashArray: '2 9', lineCap: 'round' }} />}
          {hecho.length > 1 && <Polyline positions={hecho} interactive={false} pathOptions={{ color: VERDE, weight: 6, lineCap: 'round', lineJoin: 'round' }} />}
        </>
      ) : (
        <Polyline positions={ruta.trazado} interactive={false} pathOptions={{ color: VERDE, weight: 5, lineCap: 'round', lineJoin: 'round' }} />
      )}
      {ruta.paradas.map((parada, i) => (
        <Marker key={parada.id} position={parada.posicion} icon={iconos[i]} interactive={false} keyboard={false} zIndexOffset={parada.id === proximaId ? 500 : 0} />
      ))}
      {regreso && posicion && <Polyline positions={[posicion, regreso]} interactive={false} pathOptions={{ color: '#6E4206', weight: 2.5, dashArray: '3 6' }} />}
      {posicion && (
        <>
          <Circle center={posicion} radius={Math.min(posicion.precision ?? 30, 60)} interactive={false} pathOptions={{ color: '#1A73E8', weight: 0, fillOpacity: 0.12 }} />
          <CircleMarker center={posicion} radius={8} interactive={false} pathOptions={{ color: '#fff', weight: 3, fillColor: '#1A73E8', fillOpacity: 1 }} />
        </>
      )}
    </MapContainer>
  );
}
