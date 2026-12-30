// Parámetros de "Cerca de mí" e "Ir a la especie".
// El radio se puede cambiar con VITE_GEO_RADIO_M sin tocar el código.
const env = import.meta.env ?? {};

function numeroPositivo(valor: unknown, porDefecto: number) {
  const numero = Number(valor);
  return Number.isFinite(numero) && numero > 0 ? numero : porDefecto;
}

export const CONFIG_GEO = Object.freeze({
  // Radio de "Cerca de mí".
  radioEntradaM: numeroPositivo(env.VITE_GEO_RADIO_M, 25),
  // Un árbol que ya está en la lista solo sale al superar radio + margen,
  // así no aparece y desaparece con el error normal del GPS.
  margenSalidaM: 10,
  // Distancia a la que se considera que el visitante llegó a la especie.
  radioLlegadaM: 10,
  // Bajo copas densas el GPS empeora: lecturas con un error mayor se ignoran.
  precisionMaximaM: 60,
  // Suavizado: se promedian las últimas lecturas de esta ventana.
  ventanaSuavizadoMs: 15000,
  maxMuestras: 5,
  // Caminando nadie supera esta velocidad: si una lectura la implica, es un salto del GPS.
  velocidadMaximaMs: 3,
  // Velocidad de caminata para estimar los minutos que faltan.
  velocidadCaminataMs: 1.2,
  // Metros que debe cambiar la distancia al árbol para decir "te acercas" o "te alejas".
  // Por debajo de este valor el cambio puede ser solo ruido del GPS.
  umbralTendenciaM: 4,
});
