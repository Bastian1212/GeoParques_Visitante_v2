import { Lapiz, type Punto, type Tramo } from './trazo.ts';

// Por dónde pasa el sendero de Inicio. Se mide dónde quedó cada elemento y el camino se arma a su
// alrededor, así sirve con cualquier título, cantidad de especies, rutas o eventos. Toda sección que
// pueda faltar (rutas, especies, artículos, eventos) se salta sin cortar el camino.

/** Dibujo de una ruta en una caja de 400 × 300, repartido en puntos a distancias iguales. */
export interface FormaRuta {
  puntos: Punto[];
  /** Parte del recorrido (0 a 1) en que queda cada parada. */
  avances: number[];
}
export const CAJA_RUTA = { ancho: 400, alto: 300, puntos: 260 };

export interface Caja { x: number; y: number; w: number; h: number; r: number; b: number; cx: number; cy: number }

const aCaja = (x: number, y: number, w: number, h: number): Caja => ({ x, y, w, h, r: x + w, b: y + h, cx: x + w / 2, cy: y + h / 2 });

/** Caja de un elemento en coordenadas de la página. */
export function cajaDe(elemento: Element): Caja {
  const { left, top, width, height } = elemento.getBoundingClientRect();
  return aCaja(left, top + window.scrollY, width, height);
}

/** Las líneas en que quedó partido un título, ajustadas al alto de sus letras. */
function lineasDe(titulo: Element): Caja[] {
  const lineas: Caja[] = [];
  const textos = document.createTreeWalker(titulo, NodeFilter.SHOW_TEXT);
  const rango = document.createRange();
  for (let nodo = textos.nextNode(); nodo; nodo = textos.nextNode()) {
    if (!nodo.textContent?.trim() || !nodo.parentElement) continue;
    const alto = (parseFloat(getComputedStyle(nodo.parentElement).fontSize) || 16) * 0.86;
    rango.selectNodeContents(nodo);
    for (const { left, right, top, height, width } of rango.getClientRects()) {
      if (width < 1) continue;
      const centro = top + height / 2 + window.scrollY;
      const misma = lineas.findIndex(({ cy }) => Math.abs(cy - centro) < alto / 2);
      const previa = lineas[misma];
      const x = previa ? Math.min(previa.x, left) : left;
      const linea = aCaja(x, centro - alto / 2, (previa ? Math.max(previa.r, right) : right) - x, alto);
      if (previa) lineas[misma] = linea; else lineas.push(linea);
    }
  }
  return lineas.sort((a, b) => a.y - b.y);
}

export interface Recorrido {
  tramos: Tramo[];
  /** Cajas de los nombres de especies, en orden. */
  filas: Caja[];
  /** Altura de la pantalla (0 a 1) que decide qué especie se está mirando. */
  foco: number;
}

/** @param grosor Grosor de la línea en px: el trazo se corre la mitad para calzar con los bordes. */
export function trazarRecorrido(raiz: HTMLElement, vh: number, grosor: number, forma: FormaRuta | null): Recorrido {
  const uno = (selector: string) => raiz.querySelector(selector);
  const todos = (selector: string) => [...raiz.querySelectorAll(selector)];
  const cajaSi = (selector: string) => { const elemento = uno(selector); return elemento ? cajaDe(elemento) : null; };

  const W = raiz.clientWidth;
  const ancho = W >= 820;
  const m = grosor / 2;
  const lapiz = new Lapiz(vh);
  const copia = cajaSi('.sd-copia') ?? aCaja(24, vh * 0.6, W - 48, 100);
  const orilla = cajaSi('.sd-titular > span')?.x ?? copia.x;
  const der = W - Math.max(13, orilla * 0.4);
  const izq = Math.max(11, orilla * 0.4);
  let foco = 0.5;
  let filas: Caja[] = [];

  // 1. Portada: rodea el título por arriba y por la derecha.
  const portada = cajaSi('.sd-portada');
  if (portada) {
    const titular = uno('.sd-portada .sd-titular');
    const lineas = titular ? lineasDe(titular) : [];
    if (lineas.length === 0) lineas.push(copia);
    const primera = lineas[0];
    const ultima = lineas[lineas.length - 1];
    if (ancho) {
      const y = Math.max((cajaSi('.sd-cabecera')?.b ?? 60) + 22, Math.min(primera.y, copia.y) - Math.min(70, vh * 0.07));
      lapiz.tramo('portada', { x: orilla + m, y: y + 8, angulo: -20 }).ir(W * 0.34, y, 10, { marca: false }).ir(W * 0.66, y - 4, -6, { marca: false })
        .ir(der, primera.cy, 90, { marca: false, sale: 0.5, llega: 0.45 }).en(0)
        .ir(der, vh < 520 ? copia.b - 12 : Math.min(copia.b - 70, portada.b - 150), 90, { altura: 0.86 })
        .ir(W * 0.66, portada.b - Math.min(52, vh * 0.1), 180, { altura: 0.8 }).ir(W * 0.3, portada.b + 4, 150, { altura: 0.72 });
    } else {
      const y = primera.y - 46;
      lapiz.tramo('portada', { x: orilla + 4, y: y + 14, angulo: -35 }).ir(W * 0.5, y, 14, { marca: false });
      // Una primera línea corta deja lugar para bajar en diagonal; si es larga, el camino va por la orilla.
      if (primera.r + 24 < W * 0.74) lapiz.ir(W * 0.74, primera.cy - 6, 60, { marca: false });
      lapiz.ir(der, (lineas[1] ?? primera).cy, 90, { marca: false, sale: 0.5 });
      const radio = ultima.h * 0.23;
      // La vuelta final entra por encima de la última línea. Con letras grandes cabe bajo la penúltima;
      // si no hay ese espacio, tiene que pasar a su derecha.
      const penultima = lineas.at(-2) ?? ultima;
      const cabeDebajo = ultima.cy - radio + 4 - penultima.b > grosor * 2 && der - penultima.r > 36;
      const ux = Math.min(Math.max(ultima.r + 44, cabeDebajo ? 0 : penultima.r + 20), der - 50);
      if (lineas.length > 1 && ux - radio - 10 > ultima.r && (cabeDebajo || ux - 16 > penultima.r)) lapiz.ir(ux, ultima.cy - radio + 4, 180, { marca: false, sale: 0.5 }).arco(ux, ultima.cy + 4, radio, -90, -180).en(0).ir(der, ultima.b + 46, 90, { altura: 0.7, sale: 0.5 });
      else lapiz.ir(der, ultima.b, 90, { marca: false }).en(0);
      lapiz.ir(der, copia.b - 20, 90, { altura: 0.8 }).ir(W * 0.5, portada.b - 64, 180, { altura: 0.76, sale: 0.6 }).ir(W * 0.3, portada.b, 130, { altura: 0.7 });
    }
  }

  // 2. Cerca de mí: se vuelve el círculo de los 50 metros, entra al centro y sale por abajo.
  const radioCerca = cajaSi('.sd-radio');
  const cerca = cajaSi('.sd-cerca');
  if (radioCerca && cerca) {
    const { cx, cy, w } = radioCerca;
    const r = w / 2 - m;
    const velocidad = ancho ? 5.4 : 3.6;
    const y0 = cy - 0.5 * vh - 24;
    const medio = (Math.PI * r) / 2 / velocidad;
    const vecinos = todos('.sd-vecino');
    lapiz.tramo('cerca').ir(cx, cy - r, 0, { marca: false, sale: ancho ? 0.5 : 0.62, llega: ancho ? 0.4 : 0.5 }).en(y0 - (2 * Math.PI * r) / velocidad)
      .arco(cx, cy, r, -90, 50).hito(uno('.sd-disco')).arco(cx, cy, r, -40, 50).hito(vecinos[0]).arco(cx, cy, r, 10, 60).hito(vecinos[1])
      .arco(cx, cy, r, 70, 60).hito(vecinos[2]).arco(cx, cy, r, 130, 50).hito(vecinos[3]).arco(cx, cy, r, 180, 90).en(y0)
      .arco(cx, cy - r / 2, r / 2, -90, 180).en(y0 + medio).en(y0 + medio + 90)
      .arco(cx, cy + r / 2, r / 2, -90, -180).en(y0 + 2 * medio + 90);
    if (ancho) lapiz.ir(der, cerca.b - 14, 90, { altura: 0.6, sale: 0.5 }).ir(der - 14, cerca.b + 40, 105, { altura: 0.6 });
    else {
      const texto = cajaSi('.sd-cerca .sd-texto') ?? cerca;
      lapiz.ir(der, texto.y + 10, 90, { altura: 0.5, sale: 0.55 }).ir(der, texto.b - 20, 90, { altura: 0.6 }).ir(W * 0.66, cerca.b, 130, { sale: 0.5 });
    }
  }

  // 3. Rutas narradas: pasa detrás de la foto y se convierte en el trazado de la ruta elegida.
  const rutas = cajaSi('.sd-rutas');
  const mapa = cajaSi('.sd-mapa');
  const foto = uno('.sd-rutas .sd-claro');
  const textoRutas = cajaSi('.sd-rutas .sd-texto');
  const elegir = cajaSi('.sd-elegir');
  if (rutas && mapa && foto && textoRutas && elegir && forma && forma.puntos.length > 6) {
    const p = cajaDe(foto);
    const escala = mapa.w / CAJA_RUTA.ancho;
    const puntos = forma.puntos.map(([x, y]): Punto => [mapa.x + x * escala, mapa.y + y * escala]);
    const [x0, y0] = puntos[0];
    const partida = (Math.atan2(puntos[5][1] - y0, puntos[5][0] - x0) * 180) / Math.PI;
    const largo = puntos.reduce((suma, [x, y], i) => (i ? suma + Math.hypot(x - puntos[i - 1][0], y - puntos[i - 1][1]) : 0), 0);
    lapiz.tramo('rutas');
    if (ancho) lapiz.ir(p.x + p.w * 0.5, p.y + p.h * 0.3, 140, { altura: 0.66 }).ir(textoRutas.cx, (textoRutas.b + mapa.y) / 2 + 8, 180, { altura: 0.6, sale: 0.5 }).ir(izq, mapa.y + mapa.h * 0.4, 90, { altura: 0.66, sale: 0.5 });
    else lapiz.ir(p.x + p.w * 0.6, p.y + p.h * 0.3, 120, { altura: 0.72 }).ir(izq, textoRutas.y - 8, 90, { sale: 0.5 }).ir(izq, textoRutas.b + 10, 90, { altura: 0.64 }).ir(izq, mapa.y + mapa.h * 0.66, 90, { altura: 0.66 });
    lapiz.ir(x0, y0, -14, { marca: false, sale: 0.62, llega: 0.5 }).girar(partida);
    const velocidad = ancho ? 5.5 : 3.3;
    const inicio = ancho ? mapa.cy - 0.5 * vh - 20 - largo / velocidad : mapa.cy - 0.66 * vh;
    const antes = lapiz.largo;
    lapiz.en(inicio);
    const paradas = todos('.sd-parada');
    let i = 1;
    forma.avances.forEach((avance, n) => {
      const hasta = Math.round(avance * (puntos.length - 1));
      if (hasta >= i) { lapiz.seguir(puntos.slice(i, hasta + 1)); i = hasta + 1; }
      lapiz.hito(paradas[n]);
    });
    lapiz.seguir(puntos.slice(i)).en(inicio + (lapiz.largo - antes) / velocidad);
    // Una ruta que no vuelve a su partida termina donde termina: el camino se corta y sigue fuera del mapa.
    const [xf, yf] = puntos[puntos.length - 1];
    const bajo = ancho ? y0 + Math.min(90, vh * 0.12) : elegir.y - 6;
    if (Math.hypot(xf - x0, yf - y0) > 14 * escala) lapiz.tramo('rutas-fin', { x: izq, y: bajo, angulo: 90 });
    else lapiz.girar(88).tramo('rutas-fin').ir(izq, ancho ? bajo : elegir.y + 30, ancho ? 95 : 90, { altura: 0.5, sale: ancho ? 0.6 : 0.5 });
    if (ancho) lapiz.ir(W * 0.24, rutas.b - Math.min(70, vh * 0.09), 0, { altura: 0.6, sale: 0.45 });
    else lapiz.ir(izq, elegir.b - 6, 90).ir(W * 0.52, rutas.b - 28, 10, { altura: 0.66, sale: 0.5 }).ir(W * 0.8, rutas.b, 90, { altura: 0.66 });
  }

  // 4. Especies: zigzag de cerro. Pasa por debajo de cada nombre, de lado a lado.
  const especies = cajaSi('.sd-especies');
  const tituloEspecies = cajaSi('.sd-especies > .sd-titulo');
  const marco = cajaSi('.sd-foto-viva');
  const nombres = cajaSi('.sd-nombres');
  const verTodas = cajaSi('.sd-especies > .sd-accion');
  filas = todos('.sd-nombre').map(cajaDe);
  if (especies && tituloEspecies && marco && nombres && verTodas && filas.length > 0) {
    const h = tituloEspecies;
    const R = ancho ? marco.x - Math.max(20, orilla * 0.42) : der;
    // La foto es sticky: pegada arriba mide el scroll y no su lugar, que es justo sobre los nombres.
    const marcoY = nombres.y - marco.h;
    // En teléfono, un nombre deja de estar activo justo antes de esconderse bajo la foto.
    const alta = Math.max(...filas.map((fila) => fila.h));
    foco = ancho ? 0.5 : Math.min(marco.h + alta + 4, vh - 100 - alta * 0.6) / vh;
    const q0 = filas[0].y - (ancho ? 30 : 26);
    lapiz.tramo('especies');
    if (ancho) lapiz.ir(R - 10, h.y + 30, 90, { altura: 0.6 }).ir(R * 0.7, q0 - 14, 180, { altura: 0.6, sale: 0.6 }).ir(izq + 34, q0, 180, { altura: 0.6 });
    else {
      lapiz.ir(W * 0.6, h.y - 54, 180, { altura: 0.7, sale: 0.5 }).ir(izq, h.y + 4, 90, { altura: 0.66, sale: 0.5 }).ir(izq, h.b - 6, 90, { altura: 0.7 })
        .ir(W * 0.5, h.b + 38, 0, { altura: 0.7, sale: 0.55 }).ir(der - 20, marcoY + 60, 90, { altura: 0.7 }).ir(W * 0.6, q0, 180, { altura: 0.7 }).ir(izq + 34, q0, 180, { altura: 0.7 });
    }
    // Cada vuelta es media pista con esquinas redondas, alternando de costado.
    let porIzquierda = true;
    for (const fila of filas) {
      const y = fila.b - (ancho ? 27 : 22);
      const radio = Math.min(38, fila.h * 0.28);
      const x = porIzquierda ? izq : R;
      const lado = porIzquierda ? 1 : -1;
      const angulo = porIzquierda ? 0 : 180;
      lapiz.ir(x, lapiz.y + radio, 90, { marca: false, sale: 0.56 }).ir(x, y - radio, 90, { marca: false }).ir(x + lado * radio, y, angulo, { marca: false, sale: 0.56 });
      const destino = (porIzquierda ? R : izq) - lado * radio;
      lapiz.ir((lapiz.x + destino) / 2, y + (ancho ? 5 : 3), angulo, { marca: false }).ir(destino, y, angulo, { marca: false }).en(fila.b - foco * vh);
      porIzquierda = !porIzquierda;
    }
    if (porIzquierda) lapiz.ir(izq, verTodas.y + 4, 90, { altura: 0.7, sale: 0.5 }).ir(izq, verTodas.b - 10, 90, { altura: 0.7 }).ir(W * 0.3, especies.b, ancho ? 16 : 90, { altura: 0.7, sale: 0.5 });
    else lapiz.ir(R, verTodas.b + 10, 90, { altura: foco + 0.06, sale: 0.5 }).ir(ancho ? R * 0.6 : W * 0.62, especies.b, 120, { altura: 0.66, sale: 0.5 });
  }

  // 5. Conoce más y eventos: por detrás de las fotos y entre las fechas.
  const conoce = cajaSi('.sd-conoce');
  const tituloConoce = cajaSi('.sd-conoce > .sd-titulo');
  const tituloEventos = cajaSi('.sd-eventos > .sd-titulo');
  const lista = cajaSi('.sd-eventos-lista');
  if (conoce && tituloConoce && tituloEventos && lista) {
    const h = tituloConoce;
    const ev = tituloEventos;
    const [a, b] = ['.sd-articulo-a', '.sd-articulo-b'].map((selector) => {
      const elemento = uno(`${selector} .sd-claro`);
      return elemento ? { foto: cajaDe(elemento), fin: cajaDe(uno(selector) ?? elemento).b } : null;
    });
    lapiz.tramo('conoce');
    if (ancho) {
      lapiz.ir(Math.max(h.r + 40, W * 0.62), h.cy, 20, { sale: 0.5 });
      if (a) lapiz.ir(W * 0.9, h.b + 40, 120).ir(a.foto.x + a.foto.w * 0.6, a.foto.y + a.foto.h * 0.45, 190, { altura: 0.66, sale: 0.5 }).ir(a.foto.x + a.foto.w * 0.8, a.foto.b - 60, 20, { sale: 0.7 });
      if (b) lapiz.ir(b.foto.cx, b.foto.y + b.foto.h * 0.55, 20).ir(der, b.foto.b - 20, 90, { altura: 0.6, sale: 0.4 }).ir(der, b.fin, 90, { altura: 0.6 });
      const sobre = Math.min(ev.y, lista.y);
      const bajo = Math.max(ev.b, lista.b) - 10;
      lapiz.ir(W * 0.6, sobre - 66, 180, { sale: 0.5 }).ir(izq + 30, sobre - 56, 170).ir(izq, ev.y + 8, 90, { sale: 0.5 }).ir(izq, bajo, 90).ir(W * 0.5, conoce.b, 20, { altura: 0.7, sale: 0.5 });
    } else {
      lapiz.ir(der, h.cy, 90, { altura: 0.66, sale: 0.5 });
      if (a) lapiz.ir(a.foto.x + a.foto.w * 0.6, a.foto.y + a.foto.h * 0.4, 170, { altura: 0.7 }).ir(izq + 10, a.foto.b - 20, 100, { altura: 0.66, sale: 0.5 }).ir(izq + 6, a.fin + 4, 80, { altura: 0.66 });
      if (b) {
        const hueco = W - b.foto.r;
        lapiz.ir(b.foto.x + b.foto.w * 0.6, b.foto.y + b.foto.h * 0.3, 30, { altura: 0.7 }).ir(W - hueco * 0.4, b.foto.b - 30, 90, { altura: 0.66, sale: 0.5 }).ir(W - hueco * 0.5, b.fin, 100, { altura: 0.66 });
      }
      lapiz.ir(W * 0.45, ev.y - 60, 180, { altura: 0.68, sale: 0.5 }).ir(izq, ev.y + 2, 90, { altura: 0.68, sale: 0.5 });
      const eventos = todos('.sd-evento').map(cajaDe);
      eventos.forEach((evento, i) => {
        const porIzquierda = i % 2 === 0;
        if (i > 0) lapiz.ir(W * (porIzquierda ? 0.6 : 0.4), (eventos[i - 1].b + evento.y) / 2, porIzquierda ? 180 : 0, { altura: 0.66, sale: 0.55 }).ir(porIzquierda ? izq : der, evento.y + 4, 90, { altura: 0.66, sale: 0.5 });
        lapiz.ir(porIzquierda ? izq : der, evento.b - 14, 90, { altura: 0.66 });
      });
      if (eventos.length === 0) lapiz.ir(izq, lista.b, 90, { altura: 0.66 });
      const porDerecha = eventos.length > 0 && eventos.length % 2 === 0;
      lapiz.ir(W * (porDerecha ? 0.7 : 0.3), conoce.b, porDerecha ? 150 : 40, { altura: 0.7, sale: 0.5 });
    }
  }

  // 6. Postal: timbra la estampilla y sale por abajo, junto al borde de la tarjeta.
  const tarjeta = cajaSi('.sd-tarjeta');
  const estampilla = cajaSi('.sd-estampilla');
  if (tarjeta && estampilla) {
    const c = tarjeta;
    const e = estampilla;
    const r = Math.min(ancho ? 74 : 40, e.w * 0.42);
    const cx = e.x - r * 0.1;
    const cy = e.b - r * 0.95;
    const d = c.r - (ancho ? Math.max(26, (c.r - e.r) * 0.5) : 14);
    lapiz.tramo('postal').ir(c.x + c.w * (ancho ? 0.55 : 0.2), c.y - 50, ancho ? 0 : 60, { altura: 0.7, sale: 0.5 }).ir(cx, cy - r, 0, { altura: 0.6, sale: 0.5 })
      .arco(cx, cy, r, -90, 360).hito(uno('.sd-estampilla')).en(cy - 0.52 * vh)
      .arco(cx, cy, r, -90, ancho ? 40 : 60).ir(d, e.b + (ancho ? 60 : 30), 90, { marca: false, sale: 0.5 }).ir(d, c.b, 90, { altura: 0.72 });
  }

  // 7. Pie: cruza la pantalla y termina dando la vuelta al logo.
  const pie = cajaSi('.sd-pie');
  const marca = uno('.sd-pie-logo');
  if (pie && marca instanceof HTMLElement) {
    const logo = cajaDe(marca);
    // offsetWidth y no la caja: hasta que llega el caminante el logo está achicado.
    const r = marca.offsetWidth * 0.86;
    const cruce = (pie.y + logo.cy - r) / 2 - 14;
    lapiz.tramo('pie').ir(Math.min(der, lapiz.x), pie.y, 90, { altura: 0.76 }).ir(W * 0.5, cruce, 180, { altura: 0.8, sale: 0.6, llega: 0.5 })
      .ir(ancho ? W * 0.14 : izq + 12, logo.cy - r * 0.3, 90, { altura: 0.82, sale: 0.6, llega: 0.5 }).ir(logo.cx, logo.cy + r, 0, { altura: 0.86, sale: 0.62, llega: 0.6 })
      .hito(marca).arco(logo.cx, logo.cy, r, 90, -360);
  }
  return { tramos: lapiz.tramos, filas, foco };
}
