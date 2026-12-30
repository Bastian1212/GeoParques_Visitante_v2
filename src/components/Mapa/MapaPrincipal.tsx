import { useEffect, useMemo, useRef, useState } from 'react';
import { divIcon, DomEvent, latLngBounds, type LeafletKeyboardEvent } from 'leaflet';
import { Circle, CircleMarker, MapContainer, Marker, Pane, Polygon, Polyline, useMap, useMapEvents } from 'react-leaflet';
import CapaBase, { CENTRO_JARDIN } from './CapaBase';
import 'leaflet/dist/leaflet.css';
import { LocateFixed, Minus, Plus } from '../ui/iconos';
import { crearIconoHito } from '../Iconos/pinesHito';
import { CONFIG_GEO } from '../../helpers/geo/config';
import { posicionDeArbol, puntosCercaDe } from '../../helpers/geo/distancia';
import { pinesSinTaparse } from '../../helpers/geo/pines';
import { conoOrientacion } from '../../helpers/geo/orientacion';
import { protegerDesmontajeMapa } from './protegerDesmontaje';
import LineaSendero from '../rutas/LineaSendero';
import { iconoParada } from '../rutas/iconoParada.ts';
import type { RutaNarrada } from '../../helpers/rutas/ruta.ts';

import type { ArbolMapa, DestinoMapa, FiltrosMapa, HitoMapa, MarcadorMapa, PosicionMapa, TipoFichaMapa, TipoHitoMapa } from './estadoMapa';

interface Props {
  arboles: ArbolMapa[]; hitos: MarcadorMapa[]; filtros: FiltrosMapa; especieId: string; encuadrarEspecie: boolean;
  destacadoId?: string; posicion: PosicionMapa | null; cercania: boolean; destino: DestinoMapa | null;
  solicitudCentro: number;
  /** En «Cerca de mí»: true mientras el mapa acompaña al visitante, false desde que lo mueve a mano. */
  onSeguir: (siguiendo: boolean) => void; onArbol: (arbol: ArbolMapa) => void;
  onHito: (info: HitoMapa, tipo: TipoFichaMapa) => void; textoUbicacion: string; nombreArbol: (arbol: ArbolMapa) => string;
  /** Hacia dónde mira el teléfono (grados desde el norte); dibuja un cono sobre el punto azul. */
  orientacion?: number | null;
  /** Con un sendero elegido el mapa muestra solo su línea y sus paradas; `todos` define el encuadre. */
  senderos?: { elegido: RutaNarrada; todos: RutaNarrada[] } | null;
  /** Desde 1024 px un panel de 400 px tapa el borde izquierdo: se centra en el área libre y se
   *  muestran los controles de zoom y ubicación abajo a la derecha. */
  escritorio?: ControlesEscritorioProps | null;
}

export interface ControlesEscritorioProps {
  onUbicacion: () => void; ubicacionActiva: boolean;
  textos: { grupo: string; acercar: string; alejar: string; ubicacion: string };
}

// Ancho del panel izquierdo (400 px) + su margen (16 px) + aire (16 px).
const ANCHO_PANEL_PX = 432;

const CLASE_CONTROL = 'mov-control flex h-12 w-12 items-center justify-center text-bosque-900 hover:bg-liquen '
  + 'focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-bosque-700';

function ControlesEscritorio({ onUbicacion, ubicacionActiva, textos }: ControlesEscritorioProps) {
  const mapa = useMap();
  const contenedor = useRef<HTMLDivElement>(null);
  // Sin esto, un clic o la rueda sobre los botones también moverían o acercarían el mapa.
  useEffect(() => {
    if (!contenedor.current) return;
    DomEvent.disableClickPropagation(contenedor.current);
    DomEvent.disableScrollPropagation(contenedor.current);
  }, []);
  return (
    <div ref={contenedor} role="group" aria-label={textos.grupo} className="absolute bottom-6 right-6 z-1000 flex flex-col items-center gap-3">
      <div className="flex w-12 flex-col overflow-hidden rounded-2xl bg-white shadow-suave">
        <button type="button" className={CLASE_CONTROL} aria-label={textos.acercar} onClick={() => mapa.zoomIn()}><Plus aria-hidden="true" size={20} /></button>
        <span aria-hidden="true" className="mx-2.5 h-px bg-borde" />
        <button type="button" className={CLASE_CONTROL} aria-label={textos.alejar} onClick={() => mapa.zoomOut()}><Minus aria-hidden="true" size={20} /></button>
      </div>
      <button
        type="button" aria-label={textos.ubicacion} aria-pressed={ubicacionActiva} onClick={onUbicacion}
        className={'mov-control flex h-14 w-14 items-center justify-center rounded-full shadow-suave focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-ubicacion '
          + (ubicacionActiva ? 'bg-ubicacion text-white' : 'bg-white text-ubicacion hover:bg-liquen')}
      >
        <LocateFixed aria-hidden="true" size={24} />
      </button>
    </div>
  );
}

const ICONOS = Object.fromEntries((['arbol', 'info', 'totem', 'mirador'] as TipoHitoMapa[]).map((tipo) => [tipo, crearIconoHito(tipo)]));
const ICONO_DESTINO = crearIconoHito('arbol', { destacado: true });
// El área que se toca (28 px) es mayor que el punto que se ve (14 px).
const ICONO_PUNTO = divIcon({ html: '<span class="block h-3.5 w-3.5 rounded-full border-2 border-white bg-bosque-700 shadow-suave"></span>', className: 'pin-hito grid place-items-center', iconSize: [28, 28] });

// Todo lo que está dentro del jardín queda a menos de esto de su centro.
const RADIO_JARDIN_M = 1000;

// Con el radio de «Cerca de mí» el círculo ocupa casi todo el ancho de un teléfono y los pines se separan.
const ZOOM_CERCANIA = 19;

// El mapa acompaña al visitante sin que se note: espera a que se aleje unos pasos del centro (así no
// tiembla con el error del GPS) y recién entonces se desliza, lento y a velocidad casi pareja.
const HOLGURA_SEGUIR_PX = 24;
const DESLIZAR = { duration: 1.6, easeLinearity: 0.5 };
const sinMovimiento = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Píxeles desde el centro de lo que dejan libre los controles y la lista hasta el centro del mapa. */
function desvioCercania(contenedor: HTMLElement): [number, number] {
  const mapa = contenedor.getBoundingClientRect();
  const lista = document.querySelector('[data-panel-cercania]')?.getBoundingClientRect();
  const controles = document.querySelector('[data-controles-mapa]')?.getBoundingClientRect();
  if (!lista || !controles) return [0, 0];
  // Con el teléfono acostado la lista va al costado; si no, abajo. Crece al llegar las especies:
  // cuenta su alto máximo (36vh).
  const alCostado = lista.left - mapa.left > 100;
  const libreHasta = alCostado ? lista.bottom : Math.min(lista.top, lista.bottom - window.innerHeight * 0.36);
  return [alCostado ? (mapa.right - lista.left) / 2 : 0, (mapa.top + mapa.bottom - controles.bottom - libreHasta) / 2];
}

function CentrarMapa({ posicion, cercania, solicitudCentro, onSeguir, destino, arboles, especieId, destacadoId, encuadrarEspecie, conPanel }: Pick<Props, 'posicion' | 'cercania' | 'solicitudCentro' | 'onSeguir' | 'destino' | 'arboles' | 'especieId' | 'destacadoId' | 'encuadrarEspecie'> & { conPanel: boolean }) {
  const mapa = useMap();
  const ultimaSolicitud = useRef(-1);
  const yaCentrado = useRef(false);
  // Dónde estaba el visitante la última vez que se centró; null si el mapa no lo está siguiendo.
  const seguido = useRef<[number, number] | null>(null);
  const ultimoDestino = useRef<string | null>(null);
  const ultimoEncuadre = useRef<{ id: string; arboles: ArbolMapa[]; conPanel: boolean; inferior: number } | null>(null);
  useEffect(() => {
    protegerDesmontajeMapa(mapa);
  }, [mapa]);
  // La vista inicial se centra en el jardín; con el panel izquierdo, el jardín se corre al área libre.
  useEffect(() => {
    if (conPanel) mapa.panBy([-ANCHO_PANEL_PX / 2, 0], { animate: false });
  }, [mapa, conPanel]);
  useEffect(() => {
    if (!especieId || !encuadrarEspecie) { ultimoEncuadre.current = null; return; }
    if (destino || !arboles.length) return;
    const panel = document.querySelector('[data-panel-especie]')?.getBoundingClientRect();
    const inferior = !conPanel && panel ? mapa.getContainer().getBoundingClientRect().bottom - panel.top + 36 : 320;
    const anterior = ultimoEncuadre.current;
    if (anterior?.id === especieId && anterior.arboles === arboles && anterior.conPanel === conPanel && anterior.inferior === inferior) return;
    const puntos = arboles.flatMap(arbol => {
      const punto = posicionDeArbol(arbol);
      return punto ? [punto] : [];
    });
    if (!puntos.length) return;
    const encuadre = puntosCercaDe({ lat: CENTRO_JARDIN[0], lng: CENTRO_JARDIN[1] }, puntos, RADIO_JARDIN_M)
      .map(({ lat, lng }): [number, number] => [lat, lng]);
    ultimoEncuadre.current = { id: especieId, arboles, conPanel, inferior };
    mapa.stop();
    mapa.fitBounds(encuadre, conPanel
      ? { paddingTopLeft: [ANCHO_PANEL_PX + 36, 100], paddingBottomRight: [100, 60], maxZoom: 18, animate: false }
      : { paddingTopLeft: [36, 170], paddingBottomRight: [36, inferior], maxZoom: 18, animate: false });
  }, [mapa, arboles, especieId, destacadoId, encuadrarEspecie, destino, conPanel]);
  useEffect(() => {
    if (!posicion || solicitudCentro === ultimaSolicitud.current) return;
    ultimaSolicitud.current = solicitudCentro;
    const punto: [number, number] = [posicion.lat, posicion.lng];
    // Con el panel izquierdo el centro visible está corrido a la derecha la mitad de su ancho:
    // se centra en un punto que queda esa distancia a la izquierda del visitante.
    const zoom = cercania ? ZOOM_CERCANIA : 18;
    // En teléfono, la lista de «Cerca de mí» taparía la mitad del círculo: se centra en lo que queda libre.
    const desvio: [number, number] = conPanel ? [-ANCHO_PANEL_PX / 2, 0] : cercania ? desvioCercania(mapa.getContainer()) : [0, 0];
    const centro = mapa.unproject(mapa.project(punto, zoom).add(desvio), zoom);
    if (cercania && yaCentrado.current && mapa.getZoom() === zoom && !sinMovimiento()) mapa.panTo(centro, DESLIZAR);
    else mapa.setView(centro, zoom, { animate: false });
    yaCentrado.current = cercania;
    seguido.current = cercania ? punto : null;
    onSeguir(cercania);
  }, [mapa, posicion, cercania, solicitudCentro, conPanel, onSeguir]);
  useEffect(() => {
    if (!cercania) { seguido.current = null; yaCentrado.current = false; return; }
    if (!posicion || !seguido.current) return;
    const punto: [number, number] = [posicion.lat, posicion.lng];
    const zoom = mapa.getZoom();
    const enMapa = mapa.project(punto, zoom);
    if (enMapa.distanceTo(mapa.project(seguido.current, zoom)) < HOLGURA_SEGUIR_PX) return;
    seguido.current = punto;
    const desvio: [number, number] = conPanel ? [-ANCHO_PANEL_PX / 2, 0] : desvioCercania(mapa.getContainer());
    mapa.panTo(mapa.unproject(enMapa.add(desvio), zoom), sinMovimiento() ? { animate: false } : DESLIZAR);
  }, [mapa, posicion, cercania, conPanel]);
  // Si el visitante mueve el mapa, manda su mano: se deja de seguir hasta que toque «Centrar».
  useEffect(() => {
    const contenedor = mapa.getContainer();
    const soltar = () => {
      if (!seguido.current) return;
      seguido.current = null;
      mapa.stop();
      onSeguir(false);
    };
    const dosDedos = (evento: TouchEvent) => { if (evento.touches.length > 1) soltar(); };
    const flechas = ({ originalEvent }: LeafletKeyboardEvent) => { if (originalEvent.key.startsWith('Arrow')) soltar(); };
    mapa.on('dragstart', soltar);
    mapa.on('keydown', flechas);
    contenedor.addEventListener('touchstart', dosDedos, { passive: true });
    return () => {
      mapa.off('dragstart', soltar);
      mapa.off('keydown', flechas);
      contenedor.removeEventListener('touchstart', dosDedos);
    };
  }, [mapa, onSeguir]);
  useEffect(() => {
    if (!destino) {
      ultimoDestino.current = null;
      return;
    }
    if (!posicion || ultimoDestino.current === destino.clave) return;
    ultimoDestino.current = destino.clave;
    mapa.fitBounds([[posicion.lat, posicion.lng], [destino.punto.lat, destino.punto.lng]], conPanel
      ? { paddingTopLeft: [ANCHO_PANEL_PX + 36, 100], paddingBottomRight: [100, 60], maxZoom: 18, animate: false }
      // El panel de guía mide unos 330 px en teléfono: el recorrido completo debe quedar a la vista sobre él.
      : { paddingTopLeft: [36, 140], paddingBottomRight: [36, 340], maxZoom: 18, animate: false });
  }, [mapa, posicion, destino, conPanel]);
  return null;
}

// Se encuadran todos los senderos a la vez: al pasar de uno a otro cambia la línea y el mapa no salta.
function EncuadrarSenderos({ todos, conPanel }: { todos: RutaNarrada[]; conPanel: boolean }) {
  const mapa = useMap();
  useEffect(() => {
    const contenedor = mapa.getContainer().getBoundingClientRect();
    const tarjetas = document.querySelector('[data-senderos]')?.getBoundingClientRect();
    const abajo = tarjetas ? contenedor.bottom - tarjetas.top : 220;
    // Con el teléfono acostado las tarjetas no llegan al otro borde: el sendero va al lado, no encima.
    const alLado = tarjetas && tarjetas.right < contenedor.right - 200 ? tarjetas.right : 0;
    const limites = latLngBounds(todos.flatMap(({ trazado }) => trazado.map(({ lat, lng }): [number, number] => [lat, lng])));
    // Con zoom entero el sendero quedaría hasta la mitad de chico en un teléfono.
    const { zoomSnap } = mapa.options;
    mapa.options.zoomSnap = 0.25;
    mapa.stop();
    mapa.fitBounds(limites, conPanel
      ? { paddingTopLeft: [ANCHO_PANEL_PX + 36, 60], paddingBottomRight: [100, 60], animate: false }
      : alLado
        ? { paddingTopLeft: [alLado + 24, 96], paddingBottomRight: [32, 108], animate: false }
        : { paddingTopLeft: [32, 148], paddingBottomRight: [32, abajo + 22], animate: false });
    mapa.options.zoomSnap = zoomSnap;
  }, [mapa, todos, conPanel]);
  return null;
}

function PinesArboles({ arboles, cercania, especieId, destacadoId, nombreArbol, onArbol }: Pick<Props, 'arboles' | 'cercania' | 'especieId' | 'destacadoId' | 'nombreArbol' | 'onArbol'>) {
  const mapa = useMap();
  const [zoom, setZoom] = useState(() => mapa.getZoom());
  // Estable a propósito: si cambiara en cada dibujo, se volvería a suscribir justo cuando CentrarMapa
  // acerca el mapa y ese cambio de zoom se perdería.
  useMapEvents(useMemo(() => ({ zoomend: () => setZoom(mapa.getZoom()) }), [mapa]));
  // En «Cerca de mí» hay especies casi pegadas: la más cercana lleva el pin y las que taparía van
  // como punto, que también se toca. Al acercar el mapa se separan y pasan a ser pines.
  const conPin = useMemo(() => cercania ? pinesSinTaparse(arboles.flatMap((arbol) => {
    const punto = posicionDeArbol(arbol);
    return punto ? [{ id: arbol._id, ...mapa.project([punto.lat, punto.lng], zoom) }] : [];
  })) : null, [mapa, arboles, cercania, zoom]);
  return arboles.map((arbol) => {
    const punto = posicionDeArbol(arbol);
    if (!punto) return null;
    const destacado = arbol._id === destacadoId;
    const comoPunto = conPin !== null && !destacado && !conPin.has(arbol._id);
    const nombre = nombreArbol(arbol);
    return (
      <Marker
        // Leaflet no cambia el nombre de un pin ya creado, y las fichas pueden llegar después.
        key={`${arbol._id}-${nombre}`}
        position={punto}
        icon={destacado ? ICONO_DESTINO : comoPunto ? ICONO_PUNTO : ICONOS.arbol}
        opacity={especieId && arbol.treeCard !== especieId ? 0.25 : 1}
        // El punto va sobre los pines vecinos: si no, el cuerpo de uno podría esconderlo.
        zIndexOffset={destacado ? 500 : comoPunto ? 300 : 0}
        title={nombre}
        alt={nombre}
        eventHandlers={{ click: () => onArbol(arbol) }}
      />
    );
  });
}

export default function MapaPrincipal({
  arboles, hitos, filtros, especieId, destacadoId, posicion, cercania, destino,
  solicitudCentro, onSeguir, onArbol, onHito, textoUbicacion, nombreArbol, encuadrarEspecie, escritorio = null, orientacion = null, senderos = null,
}: Props) {
  // Durante una guía solo se ve el destino: el árbol elegido o el hito (tótem o mirador).
  const visibles = destino ? (destino.tipo === 'arbol' ? [destino.arbol] : []) : arboles;
  const hitosVisibles = destino ? (destino.tipo === 'hito' ? [destino.hito] : []) : hitos.filter(({ tipo }) => filtros[tipo]);
  const paradas = useMemo(() => (senderos?.elegido.paradas ?? []).map(({ id, posicion: punto }, i) => ({ id, punto, icono: iconoParada(i + 1, 'pendiente') })), [senderos?.elegido]);
  return (
    <MapContainer
      center={CENTRO_JARDIN}
      zoom={17}
      minZoom={14}
      zoomControl={false}
      attributionControl={false}
      className="h-full w-full bg-musgo"
      style={{ background: '#E6F0E7' }}
    >
      <CapaBase />
      <CentrarMapa posicion={posicion} cercania={cercania} solicitudCentro={solicitudCentro} onSeguir={onSeguir} destino={destino} arboles={arboles} especieId={especieId} destacadoId={destacadoId} encuadrarEspecie={encuadrarEspecie} conPanel={Boolean(escritorio)} />
      {escritorio && <ControlesEscritorio {...escritorio} />}
      {/* Capa propia bajo las demás figuras (overlayPane = 400): el cono llega después que el punto
          azul y, en la misma capa, quedaría encima de él. */}
      <Pane name="orientacion" style={{ zIndex: 390 }}>
        {posicion && typeof orientacion === 'number' && (
          <Polygon positions={conoOrientacion(posicion, orientacion, 22)} interactive={false} pathOptions={{ stroke: false, fillColor: '#1A73E8', fillOpacity: 0.28 }} />
        )}
      </Pane>
      {posicion && (
        <>
          {cercania &&<Circle center={posicion} radius={CONFIG_GEO.radioEntradaM} pathOptions={{ color: '#1A73E8', weight: 1, fillOpacity: 0.08 }} />}
          <CircleMarker center={posicion} radius={8} pathOptions={{ color: '#fff', weight: 3, fillColor: '#1A73E8', fillOpacity: 1 }} />
          <Circle center={posicion} radius={Math.min(posicion.precision ?? 60, 60)} pathOptions={{ color: '#1A73E8', weight: 0, fillOpacity: 0.05 }} />
        </>
      )}
      {destino && posicion && (
        <Polyline positions={[posicion, destino.punto]} pathOptions={{ color: '#1A73E8', weight: 4, dashArray: '2 10', lineCap: 'round' }} />
      )}
      {senderos && (
        <>
          <EncuadrarSenderos todos={senderos.todos} conPanel={Boolean(escritorio)} />
          <LineaSendero trazado={senderos.elegido.trazado} />
          {paradas.map(({ id, punto, icono }) => <Marker key={id} position={punto} icon={icono} interactive={false} keyboard={false} />)}
        </>
      )}
      {!senderos && filtros.arbol && <PinesArboles arboles={visibles} cercania={cercania} especieId={especieId} destacadoId={destacadoId} nombreArbol={nombreArbol} onArbol={onArbol} />}
      {!senderos && destacadoId && visibles.filter((arbol) => arbol._id === destacadoId).map((arbol) => {
        const punto = posicionDeArbol(arbol);
        return punto && filtros.arbol ? <CircleMarker key={`anillo-${arbol._id}`} center={punto} radius={19} interactive={false} pathOptions={{ color: '#245C42', weight: 2, fillOpacity: 0.05, className: 'motion-safe:animate-pulse' }} /> : null;
      })}
      {!senderos && !cercania && hitosVisibles.map(({ tipo, info, tipoFicha }) => {
        const punto = posicionDeArbol(info);
        return punto ? (
          <Marker key={`${tipo}-${info._id}`} position={punto} icon={ICONOS[tipo]} zIndexOffset={destino ? 500 : 0} title={info.name} alt={info.name} eventHandlers={{ click: () => onHito(info, tipoFicha) }} />
        ) : null;
      })}
      {destino?.tipo === 'hito' && (
        <CircleMarker center={destino.punto} radius={19} interactive={false} pathOptions={{ color: '#245C42', weight: 2, fillOpacity: 0.05, className: 'motion-safe:animate-pulse' }} />
      )}
      {posicion && <span className="sr-only">{textoUbicacion}</span>}
    </MapContainer>
  );
}
