import type { Position } from '../../types.ts';
import { aRadianes, distanciaMetros } from '../geo/distancia.ts';
import type { ParadaRuta, RutaNarrada } from './ruta.ts';

// Avance del visitante por una ruta narrada: dónde va sobre el trazado, a qué parada llegó,
// cuál sigue y si se salió del sendero. Todo es lógica pura (sin GPS ni React) para probarla
// con recorridos simulados.

export const CONFIG_RUTA = Object.freeze({
  // Se considera que llegó a una parada a esta distancia (las paradas de GeoAR están a 1–5 m
  // del trazado; el margen cubre el error normal del GPS bajo los árboles).
  radioParadaM: 20,
  // Una lectura con más error que esto no dispara paradas: podría estar a 40 m de verdad.
  precisionMaximaParadaM: 35,
  // Histéresis de "te saliste del sendero": entra sobre 35 m y sale bajo 20 m, para que el
  // aviso no parpadee con el ruido del GPS.
  fueraDeRutaM: 35,
  vueltaARutaM: 20,
  // Al buscar dónde va el visitante se prefieren los tramos cercanos a su avance anterior:
  // en un circuito el inicio y el final están juntos y no debe saltar al final.
  ventanaAtrasM: 60,
  ventanaAdelanteM: 250,
  // Una parada solo se dispara si queda cerca de donde va en el recorrido (evita que, en un
  // sendero de ida y vuelta, suene la parada de la vuelta al pasar por la ida).
  ventanaParadaM: 80,
  // Si el visitante calza solo con un tramo lejano del recorrido (en un circuito, el final pasa
  // cerca del comienzo), el avance salta allá recién tras estas lecturas seguidas (10 a 15 s con
  // el GPS de un teléfono, que entrega una lectura cada 1 o 2 s): un
  // atajo de pocos pasos no debe dar por saltadas las paradas de en medio. Antes de escuchar la
  // primera parada el salto es inmediato, para poder unirse a mitad de la ruta.
  lecturasParaSaltar: 8,
});
export type ConfigRuta = typeof CONFIG_RUTA;

export interface RutaPreparada {
  ruta: RutaNarrada;
  /** Metros acumulados hasta cada punto del trazado. */
  acumulado: number[];
  /** Metros del recorrido en que queda cada parada (por id). */
  avanceParada: Map<string, number>;
}

export interface EstadoRuta {
  visitadas: string[];
  avanceM: number;
  fueraDeRuta: boolean;
  /** Lecturas seguidas que calzan solo con un tramo lejano del recorrido. */
  lecturasLejos?: number;
}
export const ESTADO_INICIAL_RUTA: EstadoRuta = Object.freeze({ visitadas: [], avanceM: 0, fueraDeRuta: false }) as EstadoRuta;

export interface LecturaRuta {
  estado: EstadoRuta;
  /** Parada a la que acaba de llegar en esta lectura (para reproducir su relato), o null. */
  llegada: ParadaRuta | null;
  proxima: ParadaRuta | null;
  distanciaProximaM: number | null;
  distanciaAlTrazadoM: number;
  restanteM: number;
  terminada: boolean;
}

interface Proyeccion { avanceM: number; distanciaM: number }

// Proyección plana local alrededor de un punto: precisa de sobra para tramos de un parque.
const METROS_POR_GRADO = 111320;
function aPlano(origen: Position, punto: Position) {
  return { x: (punto.lng - origen.lng) * METROS_POR_GRADO * Math.cos(aRadianes(origen.lat)), y: (punto.lat - origen.lat) * METROS_POR_GRADO };
}

/** Punto más cercano de cada tramo del trazado a la posición, con su avance y distancia. */
function proyecciones(posicion: Position, preparada: RutaPreparada): Proyeccion[] {
  const { trazado } = preparada.ruta;
  const resultado: Proyeccion[] = [];
  for (let i = 1; i < trazado.length; i++) {
    const a = aPlano(posicion, trazado[i - 1]);
    const b = aPlano(posicion, trazado[i]);
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const largo2 = dx * dx + dy * dy;
    // t: dónde cae la posición (el origen del plano) a lo largo del tramo, entre 0 y 1.
    const t = largo2 === 0 ? 0 : Math.min(1, Math.max(0, -(a.x * dx + a.y * dy) / largo2));
    const x = a.x + t * dx;
    const y = a.y + t * dy;
    const tramoM = preparada.acumulado[i] - preparada.acumulado[i - 1];
    resultado.push({ avanceM: preparada.acumulado[i - 1] + t * tramoM, distanciaM: Math.hypot(x, y) });
  }
  return resultado;
}

const masCercana = (lista: Proyeccion[]) => lista.reduce<Proyeccion | null>((mejor, p) => (!mejor || p.distanciaM < mejor.distanciaM ? p : mejor), null);

/**
 * Dónde va el visitante: primero cerca de su avance anterior; si ahí no calza, en todo el trazado.
 * `lejos` indica que solo calza con un tramo fuera de esa ventana.
 */
function ubicar(posicion: Position, preparada: RutaPreparada, avanceAnteriorM: number, config: ConfigRuta): Proyeccion & { lejos: boolean } {
  const todas = proyecciones(posicion, preparada);
  const enVentana = masCercana(todas.filter((p) => p.avanceM >= avanceAnteriorM - config.ventanaAtrasM && p.avanceM <= avanceAnteriorM + config.ventanaAdelanteM));
  if (enVentana && enVentana.distanciaM <= config.fueraDeRutaM) return { ...enVentana, lejos: false };
  const global = masCercana(todas) ?? { avanceM: avanceAnteriorM, distanciaM: Infinity };
  return { ...global, lejos: global.distanciaM <= config.fueraDeRutaM };
}

/** Calcula una vez lo que no cambia durante el recorrido. */
export function prepararRuta(ruta: RutaNarrada): RutaPreparada {
  const acumulado = [0];
  for (let i = 1; i < ruta.trazado.length; i++) acumulado.push(acumulado[i - 1] + distanciaMetros(ruta.trazado[i - 1], ruta.trazado[i]));
  const preparada: RutaPreparada = { ruta, acumulado, avanceParada: new Map() };
  // Cada parada se ubica sobre el trazado avanzando en orden, así dos paradas en el mismo lugar
  // de un circuito (inicio y fin) quedan en su vuelta correcta.
  let avance = 0;
  for (const parada of ruta.paradas) {
    const todas = proyecciones(parada.posicion, preparada).filter((p) => p.avanceM >= avance);
    const ubicada = masCercana(todas) ?? masCercana(proyecciones(parada.posicion, preparada));
    avance = ubicada ? ubicada.avanceM : avance;
    preparada.avanceParada.set(parada.id, avance);
  }
  return preparada;
}

/** Nuevo estado del recorrido con una lectura del GPS ya filtrada. */
export function avanzarRuta(preparada: RutaPreparada, estado: EstadoRuta, posicion: Position & { precision?: number }, config: ConfigRuta = CONFIG_RUTA): LecturaRuta {
  const { ruta } = preparada;
  const largoM = preparada.acumulado[preparada.acumulado.length - 1] ?? 0;
  const ubicacion = ubicar(posicion, preparada, estado.avanceM, config);
  const lecturasLejos = ubicacion.lejos ? (estado.lecturasLejos ?? 0) + 1 : 0;
  // Mientras se confirma un salto a un tramo lejano, el avance y el aviso quedan como estaban.
  const confirmando = ubicacion.lejos && estado.visitadas.length > 0 && lecturasLejos < config.lecturasParaSaltar;

  const fueraDeRuta = confirmando ? estado.fueraDeRuta
    : estado.fueraDeRuta ? ubicacion.distanciaM > config.vueltaARutaM : ubicacion.distanciaM > config.fueraDeRutaM;
  // Fuera del sendero el avance no se mueve: la proyección de un punto lejano no dice dónde va.
  const avanceM = fueraDeRuta || confirmando ? estado.avanceM : ubicacion.avanceM;
  const visitadas = new Set(estado.visitadas);
  const avanceDe = (parada: ParadaRuta) => preparada.avanceParada.get(parada.id) ?? 0;
  const pendientes = ruta.paradas.filter((parada) => !visitadas.has(parada.id));

  // Llegada: la parada pendiente más cercana dentro del radio, si la lectura es confiable y la
  // parada queda cerca de donde va en el recorrido (no basta con que sea la siguiente en orden:
  // en un sendero de ida y vuelta podría estar al lado, pero en la vuelta).
  let llegada: ParadaRuta | null = null;
  const confiable = posicion.precision === undefined || posicion.precision <= config.precisionMaximaParadaM;
  if (confiable) {
    let mejorM = Infinity;
    for (const parada of pendientes) {
      const distancia = distanciaMetros(posicion, parada.posicion);
      const cercaDelAvance = Math.abs(avanceDe(parada) - avanceM) <= config.ventanaParadaM;
      if (distancia <= config.radioParadaM && cercaDelAvance && distancia < mejorM) {
        llegada = parada;
        mejorM = distancia;
      }
    }
  }
  if (llegada) visitadas.add(llegada.id);

  const restantes = ruta.paradas.filter((parada) => !visitadas.has(parada.id));
  // Próxima: la primera pendiente que queda adelante; si todas quedaron atrás, la primera pendiente.
  const proxima = restantes.find((parada) => avanceDe(parada) >= avanceM - config.radioParadaM) ?? restantes[0] ?? null;
  let distanciaProximaM: number | null = null;
  if (proxima) {
    const porSendero = avanceDe(proxima) - avanceM;
    distanciaProximaM = Math.round(!fueraDeRuta && porSendero >= 0 ? porSendero : distanciaMetros(posicion, proxima.posicion));
  }

  return {
    estado: { visitadas: ruta.paradas.filter((parada) => visitadas.has(parada.id)).map((parada) => parada.id), avanceM, fueraDeRuta, lecturasLejos: confirmando ? lecturasLejos : 0 },
    llegada,
    proxima,
    distanciaProximaM,
    distanciaAlTrazadoM: Math.round(ubicacion.distanciaM),
    restanteM: Math.round(Math.max(0, largoM - avanceM)),
    terminada: restantes.length === 0,
  };
}

/** Punto del trazado a `avanceM` metros del inicio (interpolado dentro del tramo). */
export function puntoEnAvance(preparada: RutaPreparada, avanceM: number): Position {
  const { trazado } = preparada.ruta;
  const { acumulado } = preparada;
  if (avanceM <= 0) return trazado[0];
  for (let i = 1; i < trazado.length; i++) {
    if (acumulado[i] >= avanceM) {
      const tramoM = acumulado[i] - acumulado[i - 1];
      const t = tramoM === 0 ? 0 : (avanceM - acumulado[i - 1]) / tramoM;
      return { lat: trazado[i - 1].lat + t * (trazado[i].lat - trazado[i - 1].lat), lng: trazado[i - 1].lng + t * (trazado[i].lng - trazado[i - 1].lng) };
    }
  }
  return trazado[trazado.length - 1];
}

/** El trazado partido en lo ya caminado y lo que falta, para dibujarlos distinto. */
export function partirTrazado(preparada: RutaPreparada, avanceM: number): { hecho: Position[]; porHacer: Position[] } {
  const { trazado } = preparada.ruta;
  const corte = puntoEnAvance(preparada, avanceM);
  const siguiente = preparada.acumulado.findIndex((metros) => metros > avanceM);
  if (avanceM <= 0) return { hecho: [], porHacer: trazado };
  if (siguiente === -1) return { hecho: trazado, porHacer: [] };
  return { hecho: [...trazado.slice(0, siguiente), corte], porHacer: [corte, ...trazado.slice(siguiente)] };
}
