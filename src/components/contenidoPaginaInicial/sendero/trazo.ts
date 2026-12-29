// Geometría del sendero de Inicio: lógica pura, sin DOM, para poder probarla.
// El trazo se guarda como puntos cada ~7 px. Cada `marca` ata un largo del trazo a una posición del
// scroll: así se sabe hasta dónde debe ir dibujado sin intervenir el scroll del visitante.

export type Punto = [x: number, y: number];

export interface Hito { largo: number; elemento: Element }
export interface Marca { largo: number; scroll: number }

export interface Tramo {
  id: string;
  puntos: Punto[];
  /** Largo acumulado hasta cada punto. */
  largos: number[];
  marcas: Marca[];
  hitos: Hito[];
  /** El tramo no parte donde terminó el anterior: hay un corte en el camino. */
  salto: boolean;
}

export interface OpcionesCurva {
  /** Altura de la pantalla (0 a 1) en que el caminante llega a este punto. */
  altura?: number;
  /** Cuánto se estira la curva al salir y al llegar. */
  sale?: number;
  llega?: number;
  /** `false`: el punto solo da forma y no se ata al scroll. */
  marca?: boolean;
}

const RAD = Math.PI / 180;
const PASO = 7;

export const limitar = (valor: number, minimo = 0, maximo = 1) => Math.min(maximo, Math.max(minimo, valor));

/** Dibuja el sendero avanzando de punto en punto, como quien no levanta el lápiz. Ángulos en grados: 0 derecha, 90 abajo. */
export class Lapiz {
  readonly tramos: Tramo[] = [];
  private angulo = 0;
  private readonly altoPantalla: number;

  constructor(altoPantalla: number) { this.altoPantalla = altoPantalla; }

  private get tramoActual(): Tramo { return this.tramos[this.tramos.length - 1]; }
  private get fin(): Punto { return this.tramoActual.puntos[this.tramoActual.puntos.length - 1]; }
  get largo(): number { return this.tramoActual.largos[this.tramoActual.largos.length - 1]; }
  get x(): number { return this.fin[0]; }
  get y(): number { return this.fin[1]; }

  private punto(x: number, y: number) {
    const { puntos, largos } = this.tramoActual;
    if (puntos.length === 0) largos.push(0);
    else {
      const distancia = Math.hypot(x - this.x, y - this.y);
      if (distancia < 0.4) return;
      largos.push(this.largo + distancia);
    }
    puntos.push([x, y]);
  }

  /** Empieza un tramo donde terminó el anterior o, si se da un punto, en otro lugar. */
  tramo(id: string, inicio?: { x: number; y: number; angulo: number }): this {
    const desde: Punto = inicio ? [inicio.x, inicio.y] : [...this.fin];
    if (inicio) this.angulo = inicio.angulo;
    this.tramos.push({ id, puntos: [], largos: [], marcas: [], hitos: [], salto: Boolean(inicio) });
    this.punto(...desde);
    return this;
  }

  /** Curva suave hasta (x, y), llegando con la dirección `angulo`. */
  ir(x: number, y: number, angulo: number, { altura = 0.62, sale = 0.42, llega = sale, marca = true }: OpcionesCurva = {}): this {
    const [x0, y0] = this.fin;
    const distancia = Math.hypot(x - x0, y - y0);
    const pasos = Math.max(6, Math.ceil((distancia * 1.25) / PASO));
    // Si sale o llega en vertical, la curva no se pasa de largo aunque el tramo sea muy ancho.
    const tension = (grados: number, factor: number) => (Math.abs(Math.sin(grados * RAD)) > 0.9
      ? Math.min(distancia * factor, Math.max(Math.abs(y - y0) * 0.95, 16)) : distancia * factor);
    const t0 = tension(this.angulo, sale);
    const t1 = tension(angulo, llega);
    const ax = x0 + Math.cos(this.angulo * RAD) * t0;
    const ay = y0 + Math.sin(this.angulo * RAD) * t0;
    const bx = x - Math.cos(angulo * RAD) * t1;
    const by = y - Math.sin(angulo * RAD) * t1;
    for (let i = 1; i <= pasos; i++) {
      const t = i / pasos;
      const u = 1 - t;
      this.punto(u ** 3 * x0 + 3 * u * u * t * ax + 3 * u * t * t * bx + t ** 3 * x, u ** 3 * y0 + 3 * u * u * t * ay + 3 * u * t * t * by + t ** 3 * y);
    }
    this.angulo = angulo;
    return marca ? this.en(y - altura * this.altoPantalla) : this;
  }

  /** Arco alrededor de (cx, cy) desde `inicio`, en sentido horario si `giro` es positivo. */
  arco(cx: number, cy: number, radio: number, inicio: number, giro: number): this {
    const pasos = Math.ceil((Math.abs(giro) * RAD * radio) / PASO);
    for (let i = 0; i <= pasos; i++) {
      const angulo = (inicio + (giro * i) / pasos) * RAD;
      this.punto(cx + radio * Math.cos(angulo), cy + radio * Math.sin(angulo));
    }
    this.angulo = inicio + giro + (giro > 0 ? 90 : -90);
    return this;
  }

  /** Sigue una lista de puntos ya hecha (el trazado de una ruta). */
  seguir(puntos: Punto[]): this {
    for (const [x, y] of puntos) this.punto(x, y);
    return this;
  }

  /** Fija la dirección sin moverse. */
  girar(angulo: number): this { this.angulo = angulo; return this; }

  /** En este punto del trazo, el scroll debe ir en `scroll`. */
  en(scroll: number): this { this.tramoActual.marcas.push({ largo: this.largo, scroll }); return this; }

  /** Al pasar por aquí, `elemento` se abre. */
  hito(elemento: Element | null | undefined): this {
    if (elemento) this.tramoActual.hitos.push({ largo: this.largo, elemento });
    return this;
  }
}

/** Reparte `cantidad` puntos a distancias iguales: dos rutas quedan comparables y una puede volverse la otra. */
export function repartirPuntos(puntos: Punto[], cantidad: number): Punto[] {
  if (puntos.length === 0) return [];
  const largos = [0];
  for (let i = 1; i < puntos.length; i++) largos.push(largos[i - 1] + Math.hypot(puntos[i][0] - puntos[i - 1][0], puntos[i][1] - puntos[i - 1][1]));
  const total = largos[largos.length - 1];
  let j = 1;
  return Array.from({ length: cantidad }, (_, k): Punto => {
    if (total === 0) return [...puntos[0]];
    const objetivo = (total * k) / (cantidad - 1);
    while (j < puntos.length - 1 && largos[j] < objetivo) j++;
    const parte = limitar((objetivo - largos[j - 1]) / (largos[j] - largos[j - 1] || 1));
    const [x0, y0] = puntos[j - 1];
    return [x0 + (puntos[j][0] - x0) * parte, y0 + (puntos[j][1] - y0) * parte];
  });
}

/**
 * Deja las marcas en orden: el caminante nunca retrocede ni corre más de unas 5 veces lo que baja el
 * dedo, y al llegar a `tope` (el final del scroll) ya terminó el camino.
 */
export function ordenarMarcas(marcas: Marca[], tope: number): Marca[] {
  const orden = marcas.map((marca) => ({ ...marca }));
  for (let i = 1; i < orden.length; i++) orden[i].scroll = Math.max(orden[i].scroll, orden[i - 1].scroll + (orden[i].largo - orden[i - 1].largo) / 5.6);
  let limite = tope;
  for (let i = orden.length - 1; i > 0; i--) {
    orden[i].scroll = Math.min(orden[i].scroll, limite);
    limite = orden[i].scroll - (orden[i].largo - orden[i - 1].largo) / 9;
    if (orden[i - 1].scroll <= limite) break;
  }
  return orden;
}

/** Largo del sendero que debe ir dibujado con el scroll en `scroll`. */
export function largoEnScroll(marcas: Marca[], scroll: number): number {
  if (marcas.length === 0) return 0;
  if (scroll <= marcas[0].scroll) return marcas[0].largo;
  for (let i = 1; i < marcas.length; i++) {
    if (scroll < marcas[i].scroll) {
      const antes = marcas[i - 1];
      return antes.largo + (marcas[i].largo - antes.largo) * limitar((scroll - antes.scroll) / (marcas[i].scroll - antes.scroll || 1));
    }
  }
  return marcas[marcas.length - 1].largo;
}

/** Punto a `largo` px del comienzo del tramo. */
export function puntoEn({ puntos, largos }: Pick<Tramo, 'puntos' | 'largos'>, largo: number): Punto {
  let i = 0;
  let j = largos.length - 1;
  if (j <= 0) return puntos[0];
  while (j - i > 1) {
    const medio = (i + j) >> 1;
    if (largos[medio] <= largo) i = medio; else j = medio;
  }
  const parte = limitar((largo - largos[i]) / (largos[j] - largos[i] || 1));
  return [puntos[i][0] + (puntos[j][0] - puntos[i][0]) * parte, puntos[i][1] + (puntos[j][1] - puntos[i][1]) * parte];
}
