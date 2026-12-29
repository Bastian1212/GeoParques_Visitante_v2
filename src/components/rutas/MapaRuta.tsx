import { useEffect, useMemo, useState } from 'react';
import { divIcon, latLngBounds, type PointExpression } from 'leaflet';
import { Circle, CircleMarker, MapContainer, Marker, Polyline, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import type { GPSPosition, Position } from '../../types.ts';
import CapaBase, { CENTRO_JARDIN } from '../Mapa/CapaBase';
import { protegerDesmontajeMapa } from '../Mapa/protegerDesmontaje';
import { partirTrazado, puntoEnAvance, tramoTrazado, type RutaPreparada } from '../../helpers/rutas/progreso.ts';

interface Props {
  preparada: RutaPreparada;
  /** Metros ya caminados: se dibujan en verde sólido y lo que falta, punteado. */
  avanceM?: number;
  /** Metros del recorrido en que entró al sendero: lo anterior no se pinta como caminado. */
  desdeM?: number;
  visitadas?: ReadonlySet<string>;
  proximaId?: string | null;
  posicion?: GPSPosition | null;
  /** Con el visitante fuera del sendero, una línea le muestra por dónde volver. */
  fueraDeRuta?: boolean;
  /** Antes de llegar al sendero la línea lleva a este punto (la parada 1) y el mapa muestra también al visitante. */
  destino?: Position | null;
  /** Espacio que tapan las tarjetas encima del mapa: [arriba, abajo] en píxeles. */
  margen?: [number, number];
  /** Hay un panel sobre la izquierda del mapa (ver PANEL en PaginaRuta). */
  conPanel?: boolean;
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

// Mismo ancho que el panel: min(420px, 46vw) más su separación.
const anchoPanel = (anchoMapa: number) => Math.min(420, anchoMapa * 0.46) + 12;

function Encuadre({ trazado, margen, conPanel, incluir }: { trazado: Position[]; margen: [number, number]; conPanel: boolean; incluir: Position | null }) {
  const mapa = useMap();
  useEffect(() => { protegerDesmontajeMapa(mapa); }, [mapa]);
  const [arriba, abajo] = margen;
  useEffect(() => {
    if (trazado.length < 2) return undefined;
    const derecha: PointExpression = [28, abajo + 24];
    const limites = latLngBounds([...trazado, ...(incluir ? [incluir] : [])].map(({ lat, lng }) => [lat, lng]));
    const encuadrar = () => {
      mapa.invalidateSize({ animate: false });
      const izquierda: PointExpression = [28 + (conPanel ? anchoPanel(mapa.getContainer().clientWidth) : 0), arriba + 24];
      mapa.fitBounds(limites, { paddingTopLeft: izquierda, paddingBottomRight: derecha, maxZoom: 19, animate: false });
    };
    encuadrar();
    // El contenedor puede tomar su tamaño final después de montarse (transición de página,
    // rotación del teléfono): se vuelve a encuadrar cada vez que cambia.
    const observador = new ResizeObserver(encuadrar);
    observador.observe(mapa.getContainer());
    return () => observador.disconnect();
  }, [mapa, trazado, arriba, abajo, conPanel, incluir]);
  return null;
}

/** Mapa de una ruta: el sendero, sus paradas numeradas y, durante el recorrido, el visitante. */
export default function MapaRuta({ preparada, avanceM = 0, desdeM = 0, visitadas, proximaId = null, posicion = null, fueraDeRuta = false, destino = null, margen = [0, 0], conPanel = false, className = '' }: Props) {
  const { ruta } = preparada;
  const { hecho, porHacer, saltado } = useMemo(() => ({
    hecho: tramoTrazado(preparada, desdeM, avanceM),
    porHacer: partirTrazado(preparada, avanceM).porHacer,
    saltado: tramoTrazado(preparada, 0, Math.min(desdeM, avanceM)),
  }), [preparada, avanceM, desdeM]);
  const PUNTEADO = { color: VERDE_CLARO, weight: 4, dashArray: '2 9', lineCap: 'round' } as const;
  const iconos = useMemo(() => ruta.paradas.map((parada, i) => {
    const estado = visitadas?.has(parada.id) ? 'visitada' : parada.id === proximaId ? 'proxima' : 'pendiente';
    return iconoParada(i + 1, estado);
  }), [ruta.paradas, visitadas, proximaId]);
  const recorriendo = Boolean(visitadas);
  const regreso = fueraDeRuta && posicion ? destino ?? puntoEnAvance(preparada, avanceM) : null;
  // Camino al inicio, el mapa se abre una vez para mostrar al visitante; no lo sigue en cada
  // lectura para no pelear con quien mueve el mapa. Al llegar al sendero vuelve a la ruta.
  const [desde, setDesde] = useState<Position | null>(null);
  const guiando = Boolean(fueraDeRuta && destino && posicion);
  if (guiando && !desde && posicion) setDesde({ lat: posicion.lat, lng: posicion.lng });
  if (!guiando && desde) setDesde(null);

  return (
    <MapContainer center={CENTRO_JARDIN} zoom={17} minZoom={14} zoomSnap={0.25} zoomControl={false} className={`bg-musgo ${className}`} style={{ background: '#E6F0E7' }}>
      <CapaBase />
      <Encuadre trazado={ruta.trazado} margen={margen} conPanel={conPanel} incluir={desde} />
      {recorriendo ? (
        <>
          {saltado.length > 1 && <Polyline positions={saltado} interactive={false} pathOptions={PUNTEADO} />}
          {porHacer.length > 1 && <Polyline positions={porHacer} className="mov-puntos" interactive={false} pathOptions={PUNTEADO} />}
          {hecho.length > 1 && <Polyline positions={hecho} interactive={false} pathOptions={{ color: VERDE, weight: 6, lineCap: 'round', lineJoin: 'round' }} />}
        </>
      ) : (
        <>
          <Polyline positions={ruta.trazado} interactive={false} pathOptions={{ color: VERDE, weight: 7, lineCap: 'round', lineJoin: 'round' }} />
          <Polyline positions={ruta.trazado} className="mov-puntos" interactive={false} pathOptions={{ color: '#fff', weight: 3, dashArray: '1 21', lineCap: 'round' }} />
        </>
      )}
      {ruta.paradas.map((parada, i) => (
        <Marker key={parada.id} position={parada.posicion} icon={iconos[i]} interactive={false} keyboard={false} zIndexOffset={parada.id === proximaId ? 500 : 0} />
      ))}
      {regreso && posicion && <Polyline positions={[posicion, regreso]} className="mov-puntos" interactive={false} pathOptions={{ color: '#6E4206', weight: 3.5, dashArray: '2 9', lineCap: 'round' }} />}
      {posicion && (
        <>
          <Circle center={posicion} radius={Math.min(posicion.precision ?? 30, 60)} interactive={false} pathOptions={{ color: '#1A73E8', weight: 0, fillOpacity: 0.12 }} />
          <CircleMarker center={posicion} radius={8} interactive={false} pathOptions={{ color: '#fff', weight: 3, fillColor: '#1A73E8', fillOpacity: 1 }} />
        </>
      )}
    </MapContainer>
  );
}
