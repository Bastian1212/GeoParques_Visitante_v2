import { useEffect, useRef } from 'react';
import { Circle, CircleMarker, MapContainer, Marker, Polyline, TileLayer, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import { crearIconoHito } from '../Iconos/pinesHito';
import { CONFIG_GEO } from '../../helpers/geo/config';
import { posicionDeArbol } from '../../helpers/geo/distancia';
import { protegerDesmontajeMapa } from './protegerDesmontaje';

import type { ArbolMapa, DestinoMapa, FiltrosMapa, HitoMapa, MarcadorMapa, PosicionMapa, TipoFichaMapa, TipoHitoMapa } from './estadoMapa';

interface Props {
  arboles: ArbolMapa[]; hitos: MarcadorMapa[]; filtros: FiltrosMapa; especieId: string;
  destacadoId?: string; posicion: PosicionMapa | null; cercania: boolean; destino: DestinoMapa | null;
  solicitudCentro: number; onArbol: (arbol: ArbolMapa) => void;
  onHito: (info: HitoMapa, tipo: TipoFichaMapa) => void; textoUbicacion: string; nombreArbol: (arbol: ArbolMapa) => string;
}

const CENTRO_JARDIN: [number, number] = [-39.804092305408524, -73.25013058088139];
// Token público heredado, disponible únicamente al desarrollar. Producción requiere su variable.
const TOKEN_DESARROLLO = 'pk.eyJ1IjoiYmFzdGlhbjEyMTIiLCJhIjoiY2x1MnphNXc1MHBwdzJsdGdqNGQ4OGN5byJ9.ITbzAjzDNO-bWIfyriY2Pw';
const TOKEN_MAPA = import.meta.env.VITE_MAPBOX_TOKEN || (import.meta.env.DEV ? TOKEN_DESARROLLO : '');
const SIN_TESELAS = import.meta.env.VITE_MAPA_SIN_TESELAS === '1' || !TOKEN_MAPA;
const ICONOS = Object.fromEntries((['arbol', 'info', 'totem', 'mirador'] as TipoHitoMapa[]).map((tipo) => [tipo, crearIconoHito(tipo)]));
const ICONO_DESTINO = crearIconoHito('arbol', { destacado: true });

function CentrarMapa({ posicion, solicitudCentro, destino }: Pick<Props, 'posicion' | 'solicitudCentro' | 'destino'>) {
  const mapa = useMap();
  const ultimaSolicitud = useRef(-1);
  const ultimoDestino = useRef<string | null>(null);
  useEffect(() => {
    protegerDesmontajeMapa(mapa);
  }, [mapa]);
  useEffect(() => {
    if (!posicion || solicitudCentro === ultimaSolicitud.current) return;
    ultimaSolicitud.current = solicitudCentro;
    mapa.setView([posicion.lat, posicion.lng], 18);
  }, [mapa, posicion, solicitudCentro]);
  useEffect(() => {
    if (!destino) {
      ultimoDestino.current = null;
      return;
    }
    if (!posicion || ultimoDestino.current === destino.arbol._id) return;
    ultimoDestino.current = destino.arbol._id;
    mapa.fitBounds([[posicion.lat, posicion.lng], [destino.punto.lat, destino.punto.lng]], {
      paddingTopLeft: [36, 140], paddingBottomRight: [36, 280], maxZoom: 18,
    });
  }, [mapa, posicion, destino]);
  return null;
}

export default function MapaPrincipal({
  arboles, hitos, filtros, especieId, destacadoId, posicion, cercania, destino,
  solicitudCentro, onArbol, onHito, textoUbicacion, nombreArbol,
}: Props) {
  const visibles = destino ? [destino.arbol] : arboles;
  return (
    <MapContainer
      center={CENTRO_JARDIN}
      zoom={17}
      minZoom={14}
      zoomControl={false}
      className="h-full w-full bg-musgo"
      style={{ background: '#E6F0E7' }}
    >
      {!SIN_TESELAS && (
        <TileLayer
          url={`https://api.mapbox.com/styles/v1/mapbox/streets-v12/tiles/{z}/{x}/{y}?access_token=${encodeURIComponent(TOKEN_MAPA)}`}
          attribution='Map data &copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors, Imagery © <a href="https://www.mapbox.com/">Mapbox</a>'
          maxZoom={20}
          tileSize={512}
          zoomOffset={-1}
        />
      )}
      <CentrarMapa posicion={posicion} solicitudCentro={solicitudCentro} destino={destino} />
      {posicion && (
        <>
          {cercania && <Circle center={posicion} radius={CONFIG_GEO.radioEntradaM} pathOptions={{ color: '#1A73E8', weight: 1, fillOpacity: 0.08 }} />}
          <CircleMarker center={posicion} radius={8} pathOptions={{ color: '#fff', weight: 3, fillColor: '#1A73E8', fillOpacity: 1 }} />
          <Circle center={posicion} radius={Math.min(posicion.precision ?? 60, 60)} pathOptions={{ color: '#1A73E8', weight: 0, fillOpacity: 0.05 }} />
        </>
      )}
      {destino && posicion && (
        <Polyline positions={[posicion, destino.punto]} pathOptions={{ color: '#1A73E8', weight: 4, dashArray: '2 10', lineCap: 'round' }} />
      )}
      {filtros.arbol && visibles.map((arbol) => {
        const punto = posicionDeArbol(arbol);
        if (!punto) return null;
        const destacado = arbol._id === destacadoId;
        return (
          <Marker
            key={arbol._id}
            position={punto}
            icon={destacado ? ICONO_DESTINO : ICONOS.arbol}
            opacity={especieId && arbol.treeCard !== especieId ? 0.25 : 1}
            zIndexOffset={destacado ? 500 : 0}
            title={nombreArbol(arbol)}
            alt={nombreArbol(arbol)}
            eventHandlers={{ click: () => onArbol(arbol) }}
          />
        );
      })}
      {destacadoId && visibles.filter((arbol) => arbol._id === destacadoId).map((arbol) => {
        const punto = posicionDeArbol(arbol);
        return punto && filtros.arbol ? <CircleMarker key={`anillo-${arbol._id}`} center={punto} radius={19} interactive={false} pathOptions={{ color: '#245C42', weight: 2, fillOpacity: 0.05, className: 'motion-safe:animate-pulse' }} /> : null;
      })}
      {!cercania && !destino && hitos.filter(({ tipo }) => filtros[tipo]).map(({ tipo, info, tipoFicha }) => {
        const punto = posicionDeArbol(info);
        return punto ? (
          <Marker key={`${tipo}-${info._id}`} position={punto} icon={ICONOS[tipo]} title={info.name} alt={info.name} eventHandlers={{ click: () => onHito(info, tipoFicha) }} />
        ) : null;
      })}
      {posicion && <span className="sr-only">{textoUbicacion}</span>}
    </MapContainer>
  );
}
