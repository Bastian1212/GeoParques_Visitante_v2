import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import MapaPrincipal from '../components/Mapa/MapaPrincipal';
import SenderosMapa from '../components/Mapa/SenderosMapa';
import PopupHandler from '../components/Modales/PopupHandler';
import ModalReporteVisitante from '../components/Modales/ModalReporteVisitante';
import useArboles from '../hooks/arboles/useArboles';
import useArbolesDeEspecie from '../hooks/arboles/useArbolesDeEspecie';
import useFichaArbol from '../hooks/useFichaArboles/useFichaArbol';
import useFichaInformativa from '../hooks/fichaInformativa/useFichaInformativa';
import useTotem from '../hooks/totem/useTotem';
import useMirador from '../hooks/mirador/useMirador';
import useConfiguracion from '../hooks/configuracion/useConfiguracion';
import useSistemaTrack from '../hooks/sistemaTrack/useSistemaTrack';
import useGeolocalizacion from '../hooks/geo/useGeolocalizacion';
import useCercania from '../hooks/geo/useCercania';
import useArbolesCercania from '../hooks/arboles/useArbolesCercania';
import useBrujula, { solicitarPermisoBrujula, type PermisoBrujula } from '../hooks/geo/useBrujula';
import useEsEscritorio from '../hooks/useEsEscritorio';
import useRutas from '../hooks/rutas/useRutas';
import { CONFIG_GEO } from '../helpers/geo/config';
import { avanceRecorrido } from '../helpers/geo/cercania';
import { distanciaMetros, minutosCaminando, puntoCardinal, rumboGrados, posicionDeArbol } from '../helpers/geo/distancia';
import { actualizarTendencia, instruccionGiro, rumboRelativo, type EstadoTendencia } from '../helpers/geo/orientacion';
import { Boton, CapsulaVidrio, Chip, PinHito, Search, X, LocateFixed, Radio, Route, ArrowUpRight } from '../components/ui';
import { buscarFichas, claveDestinoHito, crearDestino, crearDestinoHito, distanciaAlDestino, esTipoHitoGuiable, nombreFicha, normalizarBusqueda, validarFichaId } from '../components/Mapa/estadoMapa';
import type { ArbolMapa, DestinoMapa, FichaMapa, FiltrosMapa, HitoMapa, MarcadorMapa, TipoFichaMapa, TipoHitoMapa } from '../components/Mapa/estadoMapa';

type Modo = 'inactivo' | 'ubicacion' | 'cerca' | 'guiar';
const SIN_ARBOLES: ArbolMapa[] = [];
const TIPOS: [TipoHitoMapa, string][] = [['arbol', 'arboles'], ['info', 'informacion'], ['totem', 'totems'], ['mirador', 'miradores']];
const ESTADOS_GPS: Record<string, string> = {
  buscando: 'buscando', 'precision-baja': 'precisionBaja', 'sin-senal': 'sinSenal',
  'sin-permiso': 'sinPermiso', 'no-disponible': 'noDisponible', error: 'error',
};
const SIN_TESELAS = import.meta.env.VITE_MAPA_SIN_TESELAS === '1' || (!import.meta.env.DEV && !import.meta.env.VITE_MAPBOX_TOKEN);
const LOGO = '/splash_screens/icon.png';
// Tarjetas que en teléfono flotan sobre el borde inferior y en computador (lg) se apilan dentro
// del panel izquierdo, separadas por una línea.
const EN_PANEL = 'lg:static lg:inset-auto lg:rounded-none lg:border-t lg:border-borde lg:shadow-none';
// Aviso del recorrido: alejarse debe saltar a la vista aunque se mire la pantalla de reojo.
const CLASE_TENDENCIA: Record<'inicio' | 'acercando' | 'alejando' | 'llegado', string> = {
  inicio: 'bg-liquen text-tinta-suave',
  acercando: 'bg-musgo font-bold text-bosque-900',
  alejando: 'bg-copihue-suave font-bold text-copihue',
  llegado: 'bg-musgo font-bold text-bosque-900',
};

export default function PaginaMapa() {
  const { t } = useTranslation();
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const esEscritorio = useEsEscritorio();
  const [params] = useSearchParams();
  const especieId = validarFichaId(params.get('especie'));
  const arbolId = validarFichaId(params.get('arbol'));
  // Guía a un árbol (?especie&arbol&guiar=1) o a un tótem/mirador (?hito&tipo&guiar=1).
  const hitoId = validarFichaId(params.get('hito'));
  const tipoHitoPedido = params.get('tipo');
  const tipoHito = esTipoHitoGuiable(tipoHitoPedido) ? tipoHitoPedido : null;
  const pideGuia = params.get('guiar') === '1';
  const guiaArbol = Boolean(especieId && arbolId && pideGuia);
  const guiaHito = Boolean(!guiaArbol && hitoId && tipoHito && pideGuia);
  const claveHitoPedido = guiaHito && tipoHito ? claveDestinoHito(tipoHito, hitoId) : '';
  const quiereGuiar = guiaArbol || guiaHito;
  const { treesData, cargandoArboles, errorArboles, reintentarArboles, getTreeByFilterFicha } = useArboles();
  const seleccion = useArbolesDeEspecie(especieId, getTreeByFilterFicha);
  const { fichaArbolData, getFichaArbolById, cargandoFichas, errorFichas, reintentarFichas } = useFichaArbol();
  const { fichaInformativaData } = useFichaInformativa();
  const { totemData } = useTotem();
  const { viewpointData } = useMirador();
  const { rutas } = useRutas();
  // El sendero a la vista va en la URL (?sendero): al volver desde él, el mapa sigue donde estaba.
  const senderoId = params.get('sendero');
  const sendero = !id && !especieId && !quiereGuiar ? rutas.find((ruta) => ruta.id === senderoId) ?? null : null;
  const { setDataArbolReporteProblema } = useConfiguracion();
  const { QRActivate, postTackQR, postTackProximidadMapa } = useSistemaTrack();
  const [modo, setModo] = useState<Modo>('inactivo');
  const [destino, setDestino] = useState<DestinoMapa | null>(null);
  const [llegado, setLlegado] = useState(false);
  const [intentoGps, setIntentoGps] = useState(0);
  const [solicitudCentro, setSolicitudCentro] = useState(0);
  // En «Cerca de mí» el mapa acompaña al visitante hasta que lo mueve a mano.
  const [siguiendo, setSiguiendo] = useState(false);
  const [consulta, setConsulta] = useState('');
  const [buscando, setBuscando] = useState(false);
  const [errorFicha, setErrorFicha] = useState(false);
  const [cargandoFicha, setCargandoFicha] = useState(false);
  const [popup, setPopup] = useState<{ info: FichaMapa | HitoMapa; type: TipoFichaMapa; arbol?: ArbolMapa } | null>(null);
  const [arbolSeleccionado, setArbolSeleccionado] = useState<ArbolMapa | null>(null);
  const [filtros, setFiltros] = useState<FiltrosMapa>({ arbol: true, info: true, totem: true, mirador: true });
  const [tendencia, setTendencia] = useState<EstadoTendencia | null>(null);
  const [permisoBrujula, setPermisoBrujula] = useState<PermisoBrujula>('pendiente');
  const { estado, posicion } = useGeolocalizacion(modo !== 'inactivo', intentoGps);
  const orientacion = useBrujula(modo === 'guiar' && permisoBrujula === 'concedido');
  const arbolesGenerales = useMemo<ArbolMapa[]>(() => Array.isArray(treesData) ? treesData : [], [treesData]);
  // «Cerca de mí» busca entre todos los árboles; el mapa general muestra solo los habilitados.
  const enCercania = modo === 'cerca' && !especieId;
  const todos = useArbolesCercania(enCercania);
  const esperandoTodos = enCercania && !todos.arboles && !todos.error;
  const arboles = especieId ? seleccion.arboles : enCercania ? todos.arboles ?? (esperandoTodos ? SIN_ARBOLES : arbolesGenerales) : arbolesGenerales;
  const idElegido = !quiereGuiar && arbolSeleccionado && (!especieId || arbolSeleccionado.treeCard === especieId) ? arbolSeleccionado._id : arbolId;
  const arbolElegido = arboles.find(arbol => arbol._id === idElegido && (!especieId || arbol.treeCard === especieId)) ?? null;
  const fichas = useMemo<FichaMapa[]>(() => Array.isArray(fichaArbolData) ? fichaArbolData : [], [fichaArbolData]);
  const cercanos = useCercania(arboles, modo === 'cerca' ? posicion : null);
  const fichaElegida = fichas.find((ficha) => ficha._id === especieId);
  const solicitudFicha = useRef(0);
  const funciones = useRef({ getFichaArbolById, setDataArbolReporteProblema, QRActivate, postTackQR });
  funciones.current = { getFichaArbolById, setDataArbolReporteProblema, QRActivate, postTackQR };
  const porFicha = useMemo(() => new Map(fichas.map((ficha) => [ficha._id, ficha])), [fichas]);
  const hitos: MarcadorMapa[] = [
    ...(fichaInformativaData ?? []).map((info: HitoMapa) => ({ info, tipo: 'info' as const, tipoFicha: 'InfoCard' as const })),
    ...(totemData ?? []).map((info: HitoMapa) => ({ info, tipo: 'totem' as const, tipoFicha: 'TotemCard' as const })),
    ...(viewpointData ?? []).map((info: HitoMapa) => ({ info, tipo: 'mirador' as const, tipoFicha: 'ViewpointCard' as const })),
  ];
  const hitoDestino = guiaHito ? hitos.find(({ tipo, info }) => tipo === tipoHito && validarFichaId(info._id) === hitoId) ?? null : null;

  useEffect(() => {
    setArbolSeleccionado(null);
    if (especieId) setFiltros(actual => ({ ...actual, arbol: true }));
  }, [especieId]);

  useEffect(() => {
    if (location.state?.activarCercania !== true) return;
    setModo('cerca');
    setSolicitudCentro((actual) => actual + 1);
    const nuevoState = { ...location.state };
    delete nuevoState.activarCercania;
    navigate(location.pathname + location.search, { replace: true, state: nuevoState });
  }, [location, navigate]);

  useEffect(() => {
    solicitudFicha.current += 1;
    setCargandoFicha(false);
    setPopup(null);
  }, [location.pathname, location.search]);

  useEffect(() => {
    // La URL puede pedir un recorrido, pero nunca concede permiso GPS por sí misma.
    const destinoVigente = !destino || (destino.tipo === 'arbol'
      ? guiaArbol && destino.fichaId === especieId && destino.arbol._id === arbolId
      : guiaHito && destino.clave === claveHitoPedido);
    if (!quiereGuiar || !destinoVigente) {
      setDestino(null);
      setLlegado(false);
      setModo((actual) => actual === 'guiar' ? 'inactivo' : actual);
    }
  }, [especieId, arbolId, quiereGuiar, guiaArbol, guiaHito, claveHitoPedido, destino]);

  useEffect(() => {
    if (modo !== 'guiar' || destino || !posicion) return;
    const elegido = guiaHito ? crearDestinoHito(posicion, hitoDestino) : especieId ? crearDestino(posicion, arboles, especieId, arbolId) : null;
    if (elegido) setDestino(elegido);
  }, [modo, destino, posicion, arboles, especieId, arbolId, guiaHito, hitoDestino]);

  const distancia = distanciaAlDestino(posicion, destino);
  useEffect(() => {
    if (distancia !== null && distancia < CONFIG_GEO.radioLlegadaM && estado === 'activo') setLlegado(true);
  }, [distancia, estado]);

  // Sin destino no hay recorrido: el siguiente empieza sin opinar hasta que la distancia cambie.
  useEffect(() => {
    if (distancia === null) { setTendencia(null); return; }
    setTendencia((previo) => actualizarTendencia(previo, distancia, CONFIG_GEO.umbralTendenciaM));
  }, [distancia]);

  const tendenciaActual = llegado ? null : tendencia?.tendencia ?? 'inicio';
  // En Android el teléfono vibra al empezar a alejarse; iPhone no permite vibrar desde la web.
  useEffect(() => {
    if (tendenciaActual === 'alejando') navigator.vibrate?.([180, 90, 180]);
  }, [tendenciaActual]);

  useEffect(() => {
    if (!id) return;
    const fichaId = validarFichaId(id);
    setErrorFicha(!fichaId);
    if (!fichaId) return;
    const numeroSolicitud = ++solicitudFicha.current;
    let vigente = true;
    setCargandoFicha(true);
    funciones.current.setDataArbolReporteProblema(null);
    Promise.resolve(funciones.current.getFichaArbolById(fichaId)).then((info) => {
      if (!vigente || numeroSolicitud !== solicitudFicha.current) return;
      if (!info || !validarFichaId(info._id)) {
        setErrorFicha(true);
        return;
      }
      setPopup({ info, type: 'TreeCard' });
      if (funciones.current.QRActivate) void funciones.current.postTackQR('Ficha_Arbol', info);
    }).catch(() => {
      if (vigente && numeroSolicitud === solicitudFicha.current) setErrorFicha(true);
    }).finally(() => {
      if (vigente && numeroSolicitud === solicitudFicha.current) setCargandoFicha(false);
    });
    return () => { vigente = false; };
  }, [id]);

  useEffect(() => () => { solicitudFicha.current += 1; }, []);

  const puntoElegido = arbolElegido ? posicionDeArbol(arbolElegido) : null;
  const distanciaElegido = posicion && puntoElegido ? distanciaMetros(posicion, puntoElegido) : null;
  const destacadoId = destino?.tipo === 'arbol' ? destino.arbol._id : arbolElegido?._id;
  const arbolDePopup = popup?.arbol;
  // Tótem o mirador abierto con coordenadas válidas: su ficha ofrece «Ir a…».
  const hitoDePopup = popup && popup.type !== 'TreeCard'
    ? hitos.find(({ tipo, tipoFicha, info }) => tipoFicha === popup.type && info._id === popup.info._id && esTipoHitoGuiable(tipo) && posicionDeArbol(info)) ?? null
    : null;
  // Un pin por especie, el de su árbol más cercano: con todos los árboles los pines se taparían entre sí.
  const arbolesVisibles = modo === 'cerca' ? cercanos.especies.map(({ arbol }: { arbol: ArbolMapa }) => arbol) : arboles;
  const resultados = buscarFichas(fichas, consulta).slice(0, 8);
  const lugares = consulta.trim() ? hitos.filter(({ info }) => normalizarBusqueda(info.name).includes(normalizarBusqueda(consulta))).slice(0, 4) : [];
  const mensajeGps = ESTADOS_GPS[estado] ? t(`app.cerca.estados.${ESTADOS_GPS[estado]}`) : '';
  const errorCatalogos = errorFichas || (especieId ? seleccion.error : errorArboles && !(enCercania && todos.arboles));
  const cargandoCatalogos = (cargandoFichas && !fichas.length) || (especieId ? seleccion.cargando : esperandoTodos || (cargandoArboles && !arboles.length));
  const nombre = nombreFicha(fichaElegida);
  // Nombre de lo que se busca durante la guía: la especie o el hito.
  const nombreGuia = guiaHito ? hitoDestino?.info.name || t(`app.irAHito.sinNombre.${tipoHito}`) : nombre;
  const rumbo = posicion && destino ? rumboGrados(posicion, destino.punto) : 0;
  const relativo = posicion && destino && orientacion !== null ? rumboRelativo(rumbo, orientacion) : null;
  const avance = destino && distancia !== null ? avanceRecorrido(destino.distanciaInicial, distancia) : 0;
  const senderos = useMemo(() => (sendero ? { elegido: sendero, todos: rutas } : null), [sendero, rutas]);
  const tieneArboles = arboles.some((arbol) => arbol.treeCard === especieId && posicionDeArbol(arbol));

  function actualizarConsulta(fichaId: string, guiar = false, objetivoId = '') {
    const nuevos = new URLSearchParams(params);
    // Elegir o guiar a un árbol reemplaza cualquier guía a un hito y los senderos.
    nuevos.delete('sendero');
    nuevos.delete('hito');
    nuevos.delete('tipo');
    if (fichaId) nuevos.set('especie', fichaId);
    else nuevos.delete('especie');
    if (guiar) nuevos.set('guiar', '1');
    else nuevos.delete('guiar');
    if (objetivoId) nuevos.set('arbol', objetivoId);
    else nuevos.delete('arbol');
    navigate({ pathname: '/mapa', search: nuevos.toString() ? `?${nuevos}` : '' });
  }

  function elegirEspecie(ficha: FichaMapa) {
    solicitudFicha.current += 1;
    setCargandoFicha(false);
    setModo('inactivo');
    setDestino(null);
    setArbolSeleccionado(null);
    setLlegado(false);
    setConsulta('');
    setBuscando(false);
    actualizarConsulta(ficha._id);
    setFiltros((actual) => ({ ...actual, arbol: true }));
  }

  function verSendero(idRuta: string | null, reemplazar = false) {
    if (idRuta === senderoId) return;
    setBuscando(false);
    // «Cerca de mí» esconde los pines lejanos y tiene su propio panel: queda solo el punto azul.
    setModo((actual) => (actual === 'cerca' ? 'ubicacion' : actual));
    navigate({ pathname: '/mapa', search: idRuta ? `?sendero=${idRuta}` : '' }, { replace: reemplazar });
  }

  function detener() {
    setModo('inactivo');
    setDestino(null);
    setLlegado(false);
    if (quiereGuiar) actualizarConsulta(especieId);
  }

  function iniciarUbicacion(modoNuevo: Modo, objetivo = arbolElegido) {
    if (modoNuevo === 'guiar' && (!objetivo || !validarFichaId(objetivo._id) || !validarFichaId(objetivo.treeCard) || !posicionDeArbol(objetivo))) return;
    // iPhone solo muestra el permiso de la brújula si se pide en este mismo toque, antes de cualquier await.
    if (modoNuevo === 'guiar' && permisoBrujula === 'pendiente') void solicitarPermisoBrujula().then(setPermisoBrujula);
    setIntentoGps((actual) => actual + 1);
    setModo(modoNuevo);
    setSolicitudCentro((actual) => actual + 1);
    setErrorFicha(false);
    setFiltros((actual) => ({ ...actual, arbol: true }));
    if (modoNuevo === 'guiar' && objetivo) {
      setDestino(null);
      setLlegado(false);
      setArbolSeleccionado(objetivo);
      actualizarConsulta(objetivo.treeCard, true, objetivo._id);
    } else if (modoNuevo === 'cerca') {
      setConsulta('');
      setBuscando(false);
      actualizarConsulta('');
    }
  }

  async function abrirArbol(arbol: ArbolMapa) {
    const fichaId = validarFichaId(arbol.treeCard);
    if (!fichaId) { setErrorFicha(true); return; }
    const numeroSolicitud = ++solicitudFicha.current;
    setErrorFicha(false);
    setCargandoFicha(true);
    try {
      const info = porFicha.get(fichaId) ?? await getFichaArbolById(fichaId);
      if (numeroSolicitud !== solicitudFicha.current) return;
      if (!info) { setErrorFicha(true); return; }
      setArbolSeleccionado(arbol);
      setDataArbolReporteProblema({ _id: arbol._id, geometry: arbol.geometry });
      setPopup({ info, type: 'TreeCard', arbol });
      void postTackProximidadMapa('Ficha_Arbol', arbol);
    } catch {
      if (numeroSolicitud === solicitudFicha.current) setErrorFicha(true);
    } finally {
      if (numeroSolicitud === solicitudFicha.current) setCargandoFicha(false);
    }
  }

  function abrirHito(info: HitoMapa, type: TipoFichaMapa) {
    solicitudFicha.current += 1;
    setCargandoFicha(false);
    setDataArbolReporteProblema(null);
    setPopup({ info, type });
    const tipo = { InfoCard: 'Ficha_Informativa', TotemCard: 'Totem', ViewpointCard: 'Mirador', TreeCard: 'Ficha_Arbol' }[type];
    void postTackProximidadMapa(tipo, info);
    setBuscando(false);
  }

  function guiarDesdeArbol(arbol: ArbolMapa) {
    solicitudFicha.current += 1;
    setCargandoFicha(false);
    setPopup(null);
    setDataArbolReporteProblema(null);
    iniciarUbicacion('guiar', arbol);
  }

  // Igual que guiar a un árbol, pero el destino es un tótem o mirador (va en la URL: ?hito&tipo&guiar=1).
  function guiarAHito(hito: MarcadorMapa) {
    const idHito = validarFichaId(hito.info._id);
    if (!idHito || !esTipoHitoGuiable(hito.tipo) || !posicionDeArbol(hito.info)) return;
    // iPhone solo muestra el permiso de la brújula si se pide en este mismo toque, antes de cualquier await.
    if (permisoBrujula === 'pendiente') void solicitarPermisoBrujula().then(setPermisoBrujula);
    solicitudFicha.current += 1;
    setCargandoFicha(false);
    setPopup(null);
    setDataArbolReporteProblema(null);
    setIntentoGps((actual) => actual + 1);
    setModo('guiar');
    setSolicitudCentro((actual) => actual + 1);
    setErrorFicha(false);
    setDestino(null);
    setLlegado(false);
    setArbolSeleccionado(null);
    navigate({ pathname: '/mapa', search: `?${new URLSearchParams({ hito: idHito, tipo: hito.tipo, guiar: '1' })}` });
  }

  // Botón de ubicación del mapa en computador: la primera vez pide el GPS; después solo centra.
  function pedirUbicacionEscritorio() {
    if (modo === 'inactivo') iniciarUbicacion('ubicacion');
    else setSolicitudCentro((actual) => actual + 1);
  }

  function abrirFichaElegida() {
    if (!fichaElegida) return;
    solicitudFicha.current += 1;
    setCargandoFicha(false);
    setDataArbolReporteProblema(arbolElegido ? { _id: arbolElegido._id, geometry: arbolElegido.geometry } : null);
    setPopup({ info: fichaElegida, type: 'TreeCard', arbol: arbolElegido ?? undefined });
  }

  // Safari (iOS 26+, sin instalar) ignora theme-color y pinta la franja de la hora con el fondo del
  // elemento fijo que toca el borde superior: la <section> de abajo. El mapa la tapa por completo
  // (tiene su propio fondo), así que su verde oscuro solo se ve en esa franja de Safari.
  return (
    <section className="fixed inset-0 isolate overflow-hidden bg-bosque-900 text-tinta" aria-label={t('app.nav.mapa')}>
      <div className="absolute inset-0 z-0">
        <MapaPrincipal
          arboles={arbolesVisibles} hitos={hitos} filtros={filtros} especieId={especieId} encuadrarEspecie={!quiereGuiar}
          destacadoId={destacadoId} posicion={posicion} cercania={modo === 'cerca'} destino={destino} orientacion={orientacion}
          solicitudCentro={solicitudCentro} onSeguir={setSiguiendo} onArbol={(arbol) => { void abrirArbol(arbol); }} onHito={abrirHito}
          senderos={senderos} textoUbicacion={t('app.mapa.miUbicacion')} nombreArbol={(arbol) => nombreFicha(porFicha.get(arbol.treeCard)) || t('app.mapa.tipos.arboles')}
          escritorio={esEscritorio ? {
            onUbicacion: pedirUbicacionEscritorio, ubicacionActiva: modo === 'cerca' ? siguiendo : modo !== 'inactivo',
            textos: { grupo: t('app.mapa.controles'), acercar: t('app.mapa.acercar'), alejar: t('app.mapa.alejar'), ubicacion: t(modo === 'inactivo' ? 'app.mapa.miUbicacion' : 'app.mapa.centrar') },
          } : null}
        />
      </div>

      {/* En teléfono `contents` no crea caja y cada tarjeta se posiciona sola sobre el mapa; en
          computador (lg) este contenedor es el panel izquierdo y las tarjetas se apilan dentro. */}
      <div aria-label={esEscritorio ? t('app.mapa.panel') : undefined} role={esEscritorio ? 'region' : undefined} className="contents lg:absolute lg:inset-y-4 lg:left-4 lg:z-600 lg:flex lg:w-[400px] lg:flex-col lg:overflow-hidden lg:rounded-3xl lg:bg-white lg:shadow-flotante">
      <div data-controles-mapa className="mov-panel pointer-events-none absolute inset-x-4 top-[calc(16px+env(safe-area-inset-top))] z-600 space-y-3 lg:static lg:inset-auto lg:shrink-0 lg:p-5 lg:pb-4">
        <Link to="/" className="mov-enlace pointer-events-auto hidden w-fit items-center gap-2.5 rounded-full pr-2 focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-bosque-700 lg:flex">
          <img src={LOGO} alt="" className="h-8 w-8" />
          <span className="font-display text-[19px] font-bold text-bosque-900">GeoParques</span>
        </Link>
        {quiereGuiar ? (
          <CapsulaVidrio className="pointer-events-auto flex min-h-14 items-center justify-between gap-3 px-5 py-3 lg:min-h-12 lg:bg-bosque-900 lg:py-1 lg:pl-5 lg:pr-1">
            <p className="min-w-0 truncate font-bold">{t('app.irAEspecie.rumbo', { nombre: nombreGuia })}</p>
            <button type="button" className="mov-enlace min-h-11 shrink-0 rounded-full px-2 underline focus-visible:outline-solid focus-visible:outline-2 lg:min-h-10 lg:bg-white/16 lg:px-4 lg:text-sm lg:font-bold lg:no-underline lg:hover:bg-white/25" onClick={detener}>{t('app.irAEspecie.terminar')}</button>
          </CapsulaVidrio>
        ) : (
          <>
            {/* En teléfono el buscador le quitaría mapa a «Cerca de mí»: vuelve al detenerla. La barra de
                navegación también se esconde (ver LayoutsPrincipal). */}
            <div className={`pointer-events-auto relative ${modo === 'cerca' ? 'max-lg:hidden' : ''}`}>
              <div className="flex h-14 items-center gap-3 rounded-full bg-white px-4 shadow-flotante lg:h-[52px] lg:bg-liquen lg:shadow-none">
                <Search aria-hidden="true" size={22} className="shrink-0 text-bosque-700" />
                <input
                  type="search" value={buscando ? consulta : nombre || consulta}
                  aria-label={t('app.mapa.buscarEtiqueta')} placeholder={t('app.mapa.buscarPlaceholder')}
                  className="min-w-0 flex-1 bg-transparent py-3 outline-hidden focus-visible:ring-2 focus-visible:ring-bosque-700"
                  onFocus={() => setBuscando(true)} onChange={(event) => { setConsulta(event.target.value); setBuscando(true); }}
                  onKeyDown={(event) => { if (event.key === 'Escape') { event.preventDefault(); setConsulta(''); setBuscando(false); } }}
                />
                {(especieId || consulta || buscando) && <button type="button" className="mov-enlace flex h-11 w-11 shrink-0 items-center justify-center rounded-full focus-visible:ring-2 focus-visible:ring-bosque-700" aria-label={t(especieId ? 'app.irAEspecie.quitar' : 'app.mapa.limpiarBusqueda')} onClick={() => { actualizarConsulta(''); setConsulta(''); setBuscando(false); }}><X aria-hidden="true" size={20} /></button>}
              </div>
              {buscando && (
                <div className="absolute inset-x-0 top-16 max-h-[45vh] overflow-y-auto rounded-3xl bg-white p-2 shadow-flotante" aria-label={t('app.mapa.resultados')}>
                  {resultados.map((ficha) => <button type="button" key={ficha._id} className="mov-enlace flex min-h-14 w-full items-center gap-3 rounded-2xl px-3 py-2 text-left hover:bg-musgo focus-visible:ring-2 focus-visible:ring-bosque-700" onClick={() => elegirEspecie(ficha)}><PinHito tipo="arbol" ancho={21} /><span><span className="block font-bold">{nombreFicha(ficha)}</span><i className="block text-sm text-tinta-suave">{ficha.binomialName}</i></span></button>)}
                  {lugares.map(({ info, tipo, tipoFicha }) => <button type="button" key={info._id} className="mov-enlace flex min-h-14 w-full items-center gap-3 rounded-2xl px-3 text-left hover:bg-musgo" onClick={() => abrirHito(info, tipoFicha)}><PinHito tipo={tipo} ancho={21} />{info.name}</button>)}
                  {!resultados.length && !lugares.length && !errorCatalogos && !cargandoCatalogos && <p className="p-4 text-sm">{t('app.mapa.sinResultados')}</p>}
                </div>
              )}
            </div>
            <div className={`pointer-events-auto flex gap-2 overflow-x-auto pb-1 lg:flex-wrap ${modo === 'cerca' ? 'hidden' : ''}`} role="group" aria-label={t('app.mapa.filtrosGrupo')}>
              {/* No es un filtro más: abre los senderos, y mientras están a la vista los pines sobran. */}
              {rutas.length > 0 && (
                <Chip activo={Boolean(sendero)} icono={Route} onCambio={() => verSendero(sendero ? null : rutas[0].id)} className={sendero ? 'bg-bosque-900! text-white! shadow-none!' : 'border-transparent! bg-white/92! text-tinta! shadow-suave'}>
                  {t('app.mapa.senderos')}{sendero && <X aria-hidden="true" size={16} className="-mr-1" />}
                </Chip>
              )}
              {!sendero && TIPOS.map(([tipo, clave]) => <Chip key={tipo} activo={filtros[tipo]} onCambio={(activo: boolean) => setFiltros((actual) => ({ ...actual, [tipo]: activo }))}><PinHito tipo={tipo} ancho={17} className={filtros[tipo] ? '' : 'grayscale opacity-50'} />{t(`app.mapa.tipos.${clave}`)}</Chip>)}
            </div>
            {modo === 'cerca' && <CapsulaVidrio className="pointer-events-auto flex items-center justify-between gap-3 px-5 py-1 lg:w-fit lg:bg-bosque-900 lg:py-1 lg:pl-4 lg:pr-1"><span className="flex items-center gap-2 font-bold"><span aria-hidden="true" className="h-2 w-2 rounded-full bg-green-400 motion-safe:animate-pulse" />{t('app.cerca.activo')}</span><button type="button" className="mov-enlace min-h-11 rounded-full px-2 underline lg:min-h-10 lg:bg-white/16 lg:px-4 lg:text-sm lg:font-bold lg:no-underline lg:hover:bg-white/25" onClick={detener}>{t('app.cerca.detener')}</button></CapsulaVidrio>}
          </>
        )}
        {/* Los senderos no dependen de los árboles: si estos fallan o tardan, el aviso solo taparía la línea. */}
        {!sendero && cargandoCatalogos && <p role="status" className="rounded-2xl bg-white/95 px-4 py-3 text-sm shadow-suave">{t('app.general.cargando')}</p>}
        {!sendero && errorCatalogos && <div role="alert" className="pointer-events-auto rounded-2xl bg-white/95 px-4 py-3 text-sm shadow-suave"><p className="text-copihue">{t('app.general.errorCarga')}</p><button type="button" className="mov-enlace mt-1 min-h-11 rounded-full font-bold text-bosque-700 underline focus-visible:outline-solid focus-visible:outline-2" onClick={() => { if (errorFichas) void reintentarFichas(); if (especieId) { if (seleccion.error) seleccion.reintentar(); } else if (errorArboles) void reintentarArboles(); }}>{t('app.general.reintentar')}</button></div>}
        {SIN_TESELAS && <p className="mx-auto max-w-sm rounded-2xl bg-white/95 px-4 py-2 text-center text-xs shadow-suave">{t('app.mapa.sinTeselas')}</p>}
        {(mensajeGps || errorFicha || cargandoFicha) && <p role={errorFicha ? 'alert' : 'status'} className="rounded-2xl bg-white/95 px-4 py-3 text-sm shadow-suave">{errorFicha ? t('app.general.errorCarga') : cargandoFicha ? t('app.general.cargando') : mensajeGps}</p>}
      </div>

      {sendero && <SenderosMapa rutas={rutas} elegido={sendero.id} escritorio={esEscritorio} onElegir={(idRuta) => verSendero(idRuta, true)} />}

      {!sendero && !quiereGuiar && modo !== 'cerca' && !especieId && (
        <div className="mov-panel pointer-events-none absolute inset-x-4 bottom-[calc(108px+env(safe-area-inset-bottom))] z-600 flex items-center justify-between gap-3 lg:static lg:inset-auto lg:mt-auto lg:p-5">
          <Boton icono={Radio} className="pointer-events-auto lg:w-full" onClick={() => iniciarUbicacion('cerca')}>{t('app.mapa.cercaDeMi')}</Boton>
          <Boton variante="secundario" soloIcono icono={LocateFixed} className="pointer-events-auto bg-white lg:hidden" aria-label={t('app.mapa.miUbicacion')} onClick={() => iniciarUbicacion('ubicacion')} />
        </div>
      )}

      {!sendero && modo === 'cerca' && !quiereGuiar && (
        <section data-panel-cercania data-tapa-barra className={`mov-panel absolute inset-x-4 bottom-[calc(24px+env(safe-area-inset-bottom))] z-600 max-h-[36vh] overflow-y-auto rounded-3xl bg-white px-5 py-4 shadow-flotante max-lg:lateral:left-auto max-lg:lateral:max-h-[calc(100dvh-110px)] max-lg:lateral:w-[46%] lg:max-h-none lg:min-h-0 lg:flex-1 ${EN_PANEL}`} aria-labelledby="especies-cercanas">
          <div className="flex items-center justify-between gap-2"><h1 id="especies-cercanas" className="font-display text-2xl font-bold font-stretch-75%" aria-live="polite">{t(errorCatalogos ? 'app.general.errorCarga' : cargandoCatalogos ? 'app.general.cargando' : estado !== 'activo' && !cercanos.especies.length ? 'app.mapa.cercaDeMi' : 'app.cerca.especies', { count: cercanos.especies.length })}</h1><Boton variante="secundario" soloIcono icono={LocateFixed} aria-pressed={siguiendo} className={`lg:hidden ${siguiendo ? 'text-ubicacion!' : ''}`} aria-label={t('app.mapa.centrar')} onClick={() => setSolicitudCentro((actual) => actual + 1)} /></div>
          <p className="mt-1 text-xs text-tinta-suave">{t('app.cerca.actualiza')}</p>
          {cercanos.especies.map(({ fichaId, arbol, distancia: metros }: { fichaId: string; arbol: ArbolMapa; distancia: number }) => {
            const ficha = porFicha.get(fichaId);
            return <button key={fichaId} type="button" className="mov-enlace flex min-h-16 w-full items-center gap-3 border-b border-borde py-2 text-left focus-visible:ring-2 focus-visible:ring-bosque-700" onClick={() => { void abrirArbol(arbol); }}><PinHito tipo="arbol" ancho={23} /><span className="min-w-0 flex-1"><span className="block font-bold">{nombreFicha(ficha)}</span><i className="block truncate text-sm text-tinta-suave">{ficha?.binomialName}</i></span><span className="shrink-0 text-sm">{t('app.cerca.metros', { metros: Math.round(metros) })}</span></button>;
          })}
          {!cercanos.especies.length && estado === 'activo' && !errorCatalogos && !cargandoCatalogos && <p className="py-3 text-sm">{t('app.cerca.vacio', { radio: CONFIG_GEO.radioEntradaM })}</p>}
          <p className="mt-3 text-xs leading-relaxed text-tinta-suave">{t('app.cerca.aviso')}</p>
        </section>
      )}

      {especieId && !quiereGuiar && (
        <section data-panel-especie className={`mov-panel absolute inset-x-4 bottom-[calc(108px+env(safe-area-inset-bottom))] z-600 rounded-3xl bg-white p-5 shadow-flotante ${EN_PANEL}`}>
          <h1 className="font-display text-3xl font-bold font-stretch-75%">{nombre}</h1>
          <i className="text-sm text-tinta-suave">{fichaElegida?.binomialName}</i>
          {!seleccion.cargando && !seleccion.error && <p role="status" className="mt-2 text-sm font-bold text-bosque-700">{t('app.irAEspecie.ejemplares', { count: arboles.length })}</p>}
          {arbolElegido && <p className="mt-2 text-sm font-bold text-bosque-700">{t('app.irAEspecie.arbolSeleccionado')}</p>}
          <p className="mt-2 text-sm">{errorCatalogos ? t('app.general.errorCarga') : cargandoCatalogos ? t('app.general.cargando') : !tieneArboles ? t('app.irAEspecie.sinArboles') : !arbolElegido ? t('app.irAEspecie.elegirArbol') : distanciaElegido !== null ? t('app.irAEspecie.distanciaArbol', { metros: Math.round(distanciaElegido) }) : t('app.irAEspecie.ubicacionArbol')}</p>
          <div className="mt-4 flex flex-wrap gap-2"><Boton variante="secundario" disabled={!fichaElegida} onClick={abrirFichaElegida}>{t('app.irAEspecie.verFicha')}</Boton><Boton icono={ArrowUpRight} disabled={!arbolElegido || cargandoCatalogos || errorCatalogos} onClick={() => iniciarUbicacion('guiar')}>{t('app.irAEspecie.irArbol')}</Boton>{tieneArboles && <Boton variante="secundario" soloIcono icono={LocateFixed} className="lg:hidden" aria-label={t('app.mapa.miUbicacion')} onClick={() => iniciarUbicacion('ubicacion')} />}</div>
        </section>
      )}

      {quiereGuiar && (
        <section className={`mov-panel absolute inset-x-4 bottom-[calc(24px+env(safe-area-inset-bottom))] z-600 rounded-3xl bg-white p-5 shadow-flotante ${EN_PANEL}`}>
          {destino && distancia !== null ? (
            <>
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <p className="text-sm text-tinta-suave">{t('app.irAEspecie.faltan')}</p>
                  <p className="font-display text-6xl font-bold leading-tight font-stretch-75%">{t('app.irAEspecie.metros', { metros: Math.round(distancia) })}</p>
                  <p className="text-sm text-tinta-suave">{t('app.irAEspecie.minutos', { count: minutosCaminando(distancia, CONFIG_GEO.velocidadCaminataMs) })} {t('app.irAEspecie.caminando')}</p>
                </div>
                {/* Con brújula la flecha apunta al árbol desde donde mira el teléfono; sin ella, respecto del mapa (norte arriba). */}
                {!llegado && (
                  <span aria-hidden="true" data-flecha-guia className={`mt-1 flex h-20 w-20 shrink-0 items-center justify-center rounded-full text-white shadow-suave transition-colors ${tendenciaActual === 'alejando' ? 'bg-copihue' : 'bg-bosque-700'}`}>
                    <ArrowUpRight size={44} strokeWidth={2.5} style={{ transform: `rotate(${(relativo ?? rumbo) - 45}deg)` }} />
                  </span>
                )}
              </div>
              <progress className="mt-4 h-2 w-full overflow-hidden rounded-full accent-bosque-700" value={llegado ? 1 : avance} max={1} aria-label={t('app.irAEspecie.avance')} />
              {!llegado && (
                <div className="mt-3">
                  <p className="text-base font-bold">{relativo !== null ? t(`app.irAEspecie.giro.${instruccionGiro(relativo)}`) : t('app.irAEspecie.direccion', { punto: t(`app.irAEspecie.puntos.${puntoCardinal(rumbo)}`) })}</p>
                  {relativo !== null && <p className="text-xs text-tinta-suave">{t(guiaHito ? 'app.irAHito.flechaBrujula' : 'app.irAEspecie.flechaBrujula')}</p>}
                </div>
              )}
              <p role="status" data-tendencia={llegado ? 'llegado' : tendenciaActual} className={`mt-3 rounded-2xl px-3 py-2 text-sm ${CLASE_TENDENCIA[llegado ? 'llegado' : tendenciaActual ?? 'inicio']}`}>
                {llegado ? t('app.irAEspecie.llegaste', { nombre: nombreGuia, radio: CONFIG_GEO.radioLlegadaM }) : t(`app.irAEspecie.tendencia.${tendenciaActual}`)}
              </p>
            </>
          ) : (
            guiaHito ? (
              // Tótem o mirador pedido por la URL (por ejemplo tras recargar): falta activar la ubicación.
              <>{hitoDestino && <h1 className="font-display text-3xl font-bold font-stretch-75%">{nombreGuia}</h1>}<p className="mt-2 text-sm">{hitoDestino ? t('app.irAHito.ubicacion', { nombre: nombreGuia }) : t((tipoHito === 'totem' ? totemData : viewpointData)?.length ? 'app.irAHito.noDisponible' : 'app.general.cargando')}</p><Boton className="mt-4" icono={ArrowUpRight} disabled={!hitoDestino} onClick={() => { if (hitoDestino) guiarAHito(hitoDestino); }}>{t('app.irAEspecie.iniciar')}</Boton></>
            ) : (
              <><h1 className="font-display text-3xl font-bold font-stretch-75%">{nombre}</h1><p className="mt-2 text-sm">{t(errorCatalogos ? 'app.general.errorCarga' : cargandoCatalogos ? 'app.general.cargando' : arbolElegido ? 'app.irAEspecie.ubicacionArbol' : 'app.irAEspecie.arbolNoDisponible')}</p><Boton className="mt-4" icono={ArrowUpRight} disabled={!arbolElegido || cargandoCatalogos || errorCatalogos} onClick={() => iniciarUbicacion('guiar')}>{t('app.irAEspecie.iniciar')}</Boton></>
            )
          )}        </section>
      )}
      </div>

      {popup && <PopupHandler lateral onIrAArbol={arbolDePopup ? () => guiarDesdeArbol(arbolDePopup) : undefined} onIrAHito={hitoDePopup ? () => guiarAHito(hitoDePopup) : undefined} type={popup.type} info={popup.info} closePopup={() => { solicitudFicha.current += 1; setCargandoFicha(false); setPopup(null); setDataArbolReporteProblema(null); if (id) navigate('/mapa', { replace: true }); }} />}
      <ModalReporteVisitante />
    </section>
  );
}
