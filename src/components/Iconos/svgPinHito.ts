export type TipoHito = 'arbol' | 'info' | 'totem' | 'mirador';
interface Figura { forma: string; trazo?: boolean; atributos: Readonly<Record<string, string | number>> }
// Geometría y armado del pin de hitos. Sin dependencias (ni Leaflet ni React) para que la
// misma fuente de verdad sirva al marcador del mapa, al componente <PinHito> y a las pruebas en Node.

/** Caja del dibujo; la punta queda en y=36 y los 2 px de abajo dejan aire al borde blanco. */
export const VIEWBOX_PIN = Object.freeze({ ancho: 30, alto: 38 });
const PUNTA_PIN = Object.freeze({ x: 15, y: 36 });

export const COLORES_HITO = Object.freeze({
  arbol: '#245C42',
  info: '#1F6FA8',
  totem: '#A8640A',
  mirador: '#7B4BA8',
});

export const TIPOS_HITO = Object.freeze(Object.keys(COLORES_HITO) as TipoHito[]);

export const CONTORNO_PIN = 'M15 36C13.8 34.2 3 24 3 14.5a12 12 0 0 1 24 0C27 24 16.2 34.2 15 36z';
export const CIRCULO_PIN = Object.freeze({ cx: 15, cy: 14.5, r: 8.5 });
export const TRAZO_GLIFO = 0.8;

// Congelado en profundidad: svgPinHito interpola estos valores en HTML, así que nadie debe
// poder reemplazarlos en tiempo de ejecución.
function congelar<T>(valor: T): T {
  if (valor && typeof valor === 'object') {
    Object.values(valor).forEach(congelar);
    Object.freeze(valor);
  }
  return valor;
}

/**
 * Figuras del glifo de cada hito. `trazo: true` agrega un borde del mismo color para engrosar
 * las puntas finas (pino y montañas) y que se lean a 28 px.
 * Los atributos usan nombres válidos tanto en SVG como en JSX (sin guiones).
 */
export const GLIFOS_HITO: Readonly<Record<TipoHito, readonly Figura[]>> = congelar<Record<TipoHito, Figura[]>>({
  arbol: [
    { forma: 'path', trazo: true, atributos: { d: 'M15 7.8 18.2 11.6H16.8L19.8 14.6H18.3L21.4 17.8H8.6L11.7 14.6H10.2L13.2 11.6H11.8Z' } },
    { forma: 'rect', atributos: { x: 14, y: 17.8, width: 2, height: 2.6, rx: 0.5 } },
  ],
  info: [
    { forma: 'circle', atributos: { cx: 15, cy: 10.4, r: 1.6 } },
    { forma: 'rect', atributos: { x: 13.75, y: 13, width: 2.5, height: 6.6, rx: 1.25 } },
  ],
  totem: [
    { forma: 'path', atributos: { d: 'M12.6 19V10.4a2.4 2.4 0 0 1 4.8 0V19z' } },
    { forma: 'rect', atributos: { x: 10.8, y: 18.6, width: 8.4, height: 1.8, rx: 0.9 } },
  ],
  mirador: [
    { forma: 'path', trazo: true, atributos: { d: 'M8.6 19.2 12.6 13.4 15.2 16.8 17 14.4 20.4 19.2z' } },
    { forma: 'circle', atributos: { cx: 18, cy: 10.3, r: 1.6 } },
  ],
});

/**
 * Valida el tipo contra las claves propias (no contra el prototipo, para que "constructor"
 * o "__proto__" no pasen como tipos válidos).
 * @param {string} tipo
 * @returns {string} el color del hito
 */
export function colorDeHito(tipo: unknown) {
  if (typeof tipo !== 'string' || !Object.prototype.hasOwnProperty.call(COLORES_HITO, tipo)) {
    throw new Error(`Tipo de hito desconocido: "${String(tipo)}". Tipos válidos: ${TIPOS_HITO.join(', ')}.`);
  }
  return COLORES_HITO[tipo as TipoHito];
}

/**
 * @param {[number, number]} tamano [ancho, alto] en px
 * @returns {[number, number]}
 */
function validarTamano(tamano: unknown): [number, number] {
  const valido = Array.isArray(tamano)
    && tamano.length === 2
    && tamano.every((n) => typeof n === 'number' && Number.isFinite(n) && n > 0);
  // El tamaño se interpola en el string SVG: solo se aceptan números para no abrir una vía de inyección.
  if (!valido) {
    throw new Error(`Tamaño de pin inválido: se espera [ancho, alto] con números positivos y se recibió ${JSON.stringify(tamano)}.`);
  }
  return tamano as [number, number];
}

/**
 * Punto de la caja [ancho, alto] donde cae la punta del pin, considerando que el SVG conserva
 * su proporción (preserveAspectRatio por defecto: centrado y "meet").
 * Sirve como `iconAnchor` de Leaflet para que la punta marque la coordenada exacta.
 * @param {[number, number]} tamano [ancho, alto] en px
 * @returns {[number, number]} [x, y] en px, redondeados
 */
export function anclaDePunta(tamano: unknown): [number, number] {
  const [ancho, alto] = validarTamano(tamano);
  const escala = Math.min(ancho / VIEWBOX_PIN.ancho, alto / VIEWBOX_PIN.alto);
  const desplazamientoX = (ancho - VIEWBOX_PIN.ancho * escala) / 2;
  const desplazamientoY = (alto - VIEWBOX_PIN.alto * escala) / 2;
  return [
    Math.round(desplazamientoX + PUNTA_PIN.x * escala),
    Math.round(desplazamientoY + PUNTA_PIN.y * escala),
  ];
}

function atributosSvg(atributos: Figura['atributos']) {
  return Object.entries(atributos).map(([nombre, valor]) => `${nombre}="${valor}"`).join(' ');
}

function figuraSvg({ forma, trazo, atributos }: Figura, color: string) {
  const borde = trazo ? ` stroke="${color}" stroke-width="${TRAZO_GLIFO}" stroke-linejoin="round"` : '';
  return `<${forma} ${atributosSvg(atributos)} fill="${color}"${borde}/>`;
}

/**
 * Devuelve el marcado SVG del pin de un hito. Solo interpola datos constantes de este módulo y
 * números validados, nunca contenido del usuario, por lo que es seguro usarlo como `html` de un
 * `L.divIcon`.
 * @param {'arbol'|'info'|'totem'|'mirador'} tipo
 * @param {{ tamano?: [number, number] }} [opciones] tamano: [ancho, alto] en px (por defecto el del viewBox)
 * @returns {string}
 * @throws {Error} si el tipo o el tamaño no son válidos
 */
export function svgPinHito(tipo: unknown, { tamano = [VIEWBOX_PIN.ancho, VIEWBOX_PIN.alto] }: { tamano?: unknown } = {}) {
  const color = colorDeHito(tipo);
  const [ancho, alto] = validarTamano(tamano);
  const glifo = GLIFOS_HITO[tipo as TipoHito].map((figura) => figuraSvg(figura, color)).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${ancho}" height="${alto}" viewBox="0 0 ${VIEWBOX_PIN.ancho} ${VIEWBOX_PIN.alto}" aria-hidden="true" focusable="false">`
    + `<path d="${CONTORNO_PIN}" fill="${color}" stroke="#fff" stroke-width="1"/>`
    + `<circle cx="${CIRCULO_PIN.cx}" cy="${CIRCULO_PIN.cy}" r="${CIRCULO_PIN.r}" fill="#fff"/>`
    + glifo
    + '</svg>';
}
