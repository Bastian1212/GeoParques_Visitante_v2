import { cajaDe, trazarRecorrido, type Caja, type FormaRuta } from './recorrido.ts';
import { largoEnScroll, limitar, ordenarMarcas, puntoEn, type Hito, type Marca, type Punto, type Tramo } from './trazo.ts';

// Pinta el sendero de Inicio y lo hace avanzar con el scroll. React dibuja el contenido; el motor solo
// escribe dentro de los <svg class="sd-traza"> y en atributos data-* que React no usa, así ninguno
// pisa al otro. Con movimiento reducido el camino aparece completo y nada se anima.

export interface MotorSendero {
  /** Cambia la ruta dibujada; si ya había una, la línea se transforma en la nueva. */
  mostrarRuta(forma: FormaRuta | null): void;
  destruir(): void;
}

interface Trozo { desde: number; hasta: number; nodos: SVGPathElement[]; estado: number | null }
interface TramoPintado extends Tramo { trozos: Trozo[]; guia: SVGPathElement[]; origen: number }
interface Terreno { grupo: SVGGElement; caja: Caja }
interface Especie { enlace: HTMLElement; lamina: HTMLElement; suelo: HTMLElement }

const SVG = 'http://www.w3.org/2000/svg';
/** El trazo se pinta en trozos cortos: al caminar solo cambia el trozo donde va el caminante. */
const LARGO_TROZO = 260;
const ESPERA_TITULO_MS = 3000;
/** Parte de una foto que debe estar en pantalla para que se abra. */
const FOTO_A_LA_VISTA = 0.45;

export function iniciarSendero(raiz: HTMLElement): MotorSendero {
  const quietud = window.matchMedia('(prefers-reduced-motion: reduce)');
  const documento = document.documentElement;
  const cierre = new AbortController();
  const { signal } = cierre;
  const caminante = raiz.querySelector<HTMLElement>('.sd-caminante');

  let forma: FormaRuta | null = null;
  let tramos: TramoPintado[] = [];
  let trozos: Trozo[] = [];
  let marcas: Marca[] = [];
  let hitos: Hito[] = [];
  let filas: Caja[] = [];
  let especies: Especie[] = [];
  let fotos: { elemento: Element; caja: Caja }[] = [];
  let terrenos: Terreno[] = [];
  let foco = 0.5;
  /** Largo dibujado; null mientras no se anima. */
  let largo: number | null = null;
  let listo = false;
  let paseoInicial = false;

  // Las fotos entran como un círculo y se abren cuando casi la mitad está a la vista. No esperan a la
  // línea: una foto al lado de otra (en computador) seguiría cerrada estando entera en pantalla.
  // Vuelven a cerrarse solo al quedar de nuevo más abajo de la pantalla, para abrirse otra vez.
  // Se mide aquí y no con IntersectionObserver porque Chrome descuenta el propio clip-path.
  function abrirFotos() {
    const borde = window.scrollY + window.innerHeight;
    for (const { elemento, caja } of fotos) {
      if (borde >= caja.y + caja.h * FOTO_A_LA_VISTA) elemento.setAttribute('data-ya', '');
      else if (borde <= caja.y) elemento.removeAttribute('data-ya');
    }
  }

  /* ---------- Construir ---------- */
  function trazar(tramo: Tramo): Pick<TramoPintado, 'trozos' | 'guia'> {
    const guia: SVGPathElement[] = [];
    const partes: Trozo[] = [];
    const { puntos, largos } = tramo;
    for (let i = 0; i < puntos.length - 1;) {
      let j = i + 1;
      while (j < puntos.length - 1 && largos[j] - largos[i] < LARGO_TROZO) j++;
      const parte = puntos.slice(i, j + 1);
      const xs = parte.map(([x]) => x);
      const ys = parte.map(([, y]) => y);
      const d = `M${parte.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L')}`;
      const trozo: Trozo = { desde: largos[i], hasta: largos[j], nodos: [], estado: null };
      for (const { grupo, caja } of terrenos) {
        if (Math.max(...ys) + 20 <= caja.y || Math.min(...ys) - 20 >= caja.b || Math.max(...xs) <= caja.x - 20 || Math.min(...xs) >= caja.r + 20) continue;
        const punteado = document.createElementNS(SVG, 'path');
        punteado.setAttribute('d', d);
        punteado.setAttribute('class', 'sd-por-andar');
        grupo.prepend(punteado);
        guia.push(punteado);
        const linea = document.createElementNS(SVG, 'path');
        linea.setAttribute('d', d);
        grupo.append(linea);
        trozo.nodos.push(linea);
      }
      partes.push(trozo);
      i = j;
    }
    return { trozos: partes, guia };
  }

  let anchoHecho = 0;
  let quietaHasta = 0;
  /** Con `soloRuta` se repinta únicamente el tramo de la ruta (mientras una se transforma en otra). */
  function construir(soloRuta = false) {
    const giro = !soloRuta && anchoHecho > 0 && anchoHecho !== raiz.clientWidth;
    const grosor = parseFloat(getComputedStyle(raiz).getPropertyValue('--sd-grosor')) || 6;
    const recorrido = trazarRecorrido(raiz, window.innerHeight, grosor, forma);
    const parcial = soloRuta && recorrido.tramos.length === tramos.length;
    fotos = [...raiz.querySelectorAll('.sd-claro')].map((elemento) => ({ elemento, caja: cajaDe(elemento) }));
    abrirFotos();
    filas = recorrido.filas;
    foco = recorrido.foco;
    if (!parcial) {
      const medidos = [...raiz.querySelectorAll('.sd-traza')].flatMap((svg) => {
        const grupo = svg.querySelector('g');
        return grupo && svg.parentElement ? [{ grupo, caja: cajaDe(svg.parentElement) }] : [];
      });
      for (const { grupo, caja } of medidos) { grupo.setAttribute('transform', `translate(${-caja.x} ${-caja.y})`); grupo.replaceChildren(); }
      terrenos = medidos;
      const laminas = raiz.querySelectorAll<HTMLElement>('.sd-lamina');
      const suelos = raiz.querySelectorAll<HTMLElement>('.sd-suelo > i');
      especies = [...raiz.querySelectorAll<HTMLElement>('.sd-nombre')].map((enlace, i) => ({ enlace, lamina: laminas[i], suelo: suelos[i] }));
    }
    let origen = 0;
    tramos = recorrido.tramos.map((tramo, i) => {
      const previo = tramos[i];
      let pintado: Pick<TramoPintado, 'trozos' | 'guia'>;
      if (parcial && !tramo.id.startsWith('rutas')) pintado = previo;
      else {
        if (parcial) [...previo.trozos.flatMap(({ nodos }) => nodos), ...previo.guia].forEach((nodo) => nodo.remove());
        pintado = trazar(tramo);
      }
      const completo = { ...tramo, trozos: pintado.trozos, guia: pintado.guia, origen };
      origen += tramo.largos[tramo.largos.length - 1];
      return completo;
    });
    trozos = tramos.flatMap((tramo) => tramo.trozos);
    for (const trozo of trozos) trozo.estado = null;
    const enTotal = <T extends { largo: number }>(lista: (tramo: Tramo) => T[]) => tramos.flatMap((tramo) => lista(tramo).map((dato) => ({ ...dato, largo: dato.largo + tramo.origen })));
    marcas = ordenarMarcas(enTotal((tramo) => tramo.marcas), documento.scrollHeight - window.innerHeight - 4);
    if (marcas.length > 0) marcas[marcas.length - 1].largo = origen;
    hitos = enTotal((tramo) => tramo.hitos);

    if (giro) {
      quietaHasta = performance.now() + 450;
      volverAlLugar();
      window.setTimeout(() => { if (!signal.aborted) { volverAlLugar(); mirar(); caminar(); } }, 160);
    }
    if (!soloRuta) { anchoHecho = raiz.clientWidth; mirar(); }
    if (quietud.matches) { for (const { nodos } of trozos) for (const nodo of nodos) nodo.removeAttribute('style'); return; }
    largo = largo === null ? 0 : paseoInicial ? Math.min(largo, origen) : largoEnScroll(marcas, window.scrollY);
    pintar();
  }

  /* ---------- Pintar ---------- */
  function pintar() {
    if (largo === null || tramos.length === 0) return;
    const hecho = largo;
    let cruce = 1;
    let actual = tramos[0];
    for (const tramo of tramos) {
      if (hecho >= tramo.origen) actual = tramo;
      // En un corte del camino el caminante se encoge, y vuelve a crecer donde el camino sigue.
      if (tramo.salto && tramo.origen > 0) cruce = Math.min(cruce, Math.abs(hecho - tramo.origen) / 36);
      for (const trozo of tramo.trozos) {
        const desde = tramo.origen + trozo.desde;
        const estado = hecho >= tramo.origen + trozo.hasta ? 2 : hecho <= desde ? 0 : 1;
        if (estado === trozo.estado && estado !== 1) continue;
        trozo.estado = estado;
        for (const { style } of trozo.nodos) {
          style.visibility = estado === 0 ? 'hidden' : '';
          if (estado > 0) style.strokeDasharray = estado === 1 ? `${(hecho - desde).toFixed(1)} 9999` : 'none';
        }
      }
    }
    for (const hito of hitos) hito.elemento.toggleAttribute('data-ya', hecho >= hito.largo - 6);
    const [x, y] = puntoEn(actual, hecho - actual.origen);
    if (caminante) caminante.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) scale(${cruce.toFixed(3)})`;
  }

  let cuadro = 0;
  let anterior = 0;
  function paso(ahora: number) {
    if (largo === null) { cuadro = 0; return; }
    const ms = Math.min(50, ahora - anterior);
    anterior = ahora;
    const meta = largoEnScroll(marcas, window.scrollY);
    const falta = meta - largo;
    // Al abrir la página, el primer tramo se camina con calma.
    largo = paseoInicial ? Math.min(meta, largo + Math.max(ms * 0.75, (falta * ms) / 420)) : largo + falta * (1 - Math.exp(-ms / 95));
    if (Math.abs(meta - largo) < 0.4) {
      largo = meta;
      paseoInicial = false;
      cuadro = 0;
      caminante?.setAttribute('data-quieto', '');
    } else cuadro = requestAnimationFrame(paso);
    pintar();
  }
  function caminar() {
    if (quietud.matches || cuadro || largo === null) return;
    caminante?.removeAttribute('data-quieto');
    anterior = performance.now();
    cuadro = requestAnimationFrame(paso);
  }

  /* ---------- Especies: una sola foto acompaña al nombre que se está mirando ---------- */
  let actual: Especie | null = null;
  let senalado: Element | null = null;
  let capa = 1;
  function limpiar() {
    for (const especie of especies) {
      if (especie.enlace === actual?.enlace) continue;
      especie.lamina.removeAttribute('data-vista');
      especie.suelo.removeAttribute('data-vista');
    }
  }
  function mostrar(especie: Especie | undefined) {
    if (!especie || especie.enlace === actual?.enlace) return;
    const { enlace, lamina, suelo } = especie;
    const primera = !actual?.enlace.isConnected;
    actual?.enlace.removeAttribute('data-activo');
    enlace.setAttribute('data-activo', '');
    actual = especie;
    // Lo nuevo sube encima de lo anterior, que sigue entero debajo hasta que termina el cruce.
    capa += 1;
    for (const nodo of [lamina, suelo]) { nodo.style.zIndex = String(capa); nodo.setAttribute('data-vista', ''); }
    if (primera || quietud.matches) { limpiar(); return; }
    // La foto se abre desde donde está el nombre: abajo en teléfono, al costado en computador.
    const marco = (lamina.parentElement ?? lamina).getBoundingClientRect();
    const nombre = enlace.getBoundingClientRect();
    const alLado = marco.left > 40;
    const x = alLado || !caminante ? 0 : limitar((caminante.getBoundingClientRect().left - marco.left) / marco.width) * 100;
    const y = alLado ? limitar((nombre.top + nombre.height * 0.4 - marco.top) / marco.height) * 100 : 100;
    const centro = `at ${x.toFixed(0)}% ${y.toFixed(0)}%`;
    for (const nodo of [lamina, suelo]) for (const animacion of nodo.getAnimations()) animacion.cancel();
    suelo.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 700, easing: 'ease-out' });
    lamina.animate([{ clipPath: `circle(0% ${centro})` }, { clipPath: `circle(150% ${centro})` }], { duration: 850, easing: 'cubic-bezier(.3,.7,.2,1)' })
      .finished.then(() => { if (actual?.enlace === enlace) limpiar(); }, () => { /* Se canceló porque ya entró otra especie. */ });
    lamina.querySelector('img')?.animate([{ transform: 'scale(1.18)' }, { transform: 'none' }], { duration: 1200, easing: 'cubic-bezier(.16,1,.3,1)' });
  }
  function mirar() {
    if (especies.length === 0) return;
    const apuntada = senalado && especies.find(({ enlace }) => enlace === senalado);
    if (apuntada) { mostrar(apuntada); return; }
    const y = window.scrollY + foco * window.innerHeight;
    const i = filas.findIndex((fila) => y < fila.b);
    mostrar(especies[i < 0 ? especies.length - 1 : i]);
  }
  const nombreDe = (evento: Event) => (evento.target instanceof Element ? evento.target.closest('.sd-nombre') : null);
  const senalar = (nombre: Element | null) => { if (nombre && nombre !== senalado) { senalado = nombre; mirar(); } };
  const soltar = (evento: PointerEvent | FocusEvent) => {
    const hacia = evento.relatedTarget;
    if (senalado && nombreDe(evento) === senalado && !(hacia instanceof Node && senalado.contains(hacia))) { senalado = null; mirar(); }
  };
  // Al bajar con el mouse quieto también llegan `pointermove`: solo cuenta si el puntero se movió de verdad.
  let puntero = '';
  raiz.addEventListener('pointermove', (evento) => {
    const donde = `${evento.clientX},${evento.clientY}`;
    if (evento.pointerType === 'mouse' && puntero && donde !== puntero) senalar(nombreDe(evento));
    puntero = donde;
  }, { signal });
  raiz.addEventListener('pointerout', soltar, { signal });
  raiz.addEventListener('focusin', (evento) => { const nombre = nombreDe(evento); if (nombre?.matches(':focus-visible')) senalar(nombre); }, { signal });
  raiz.addEventListener('focusout', soltar, { signal });

  /* ---------- Girar el teléfono sin perder el lugar ---------- */
  let lugar: { elemento: Element; parte: number; arriba: boolean } | null = null;
  function recordar() {
    if (performance.now() < quietaHasta) return;
    const y = window.scrollY + foco * window.innerHeight;
    for (const elemento of [...especies.map(({ enlace }) => enlace), ...raiz.querySelectorAll(':scope > section')]) {
      const caja = cajaDe(elemento);
      if (y >= caja.y && y < caja.b) { lugar = { elemento, parte: (y - caja.y) / caja.h, arriba: window.scrollY < 4 }; return; }
    }
    lugar = null;
  }
  function volverAlLugar() {
    if (!lugar || lugar.arriba || !lugar.elemento.isConnected) return;
    const caja = cajaDe(lugar.elemento);
    window.scrollTo({ top: caja.y + caja.h * lugar.parte - foco * window.innerHeight, behavior: 'instant' });
  }

  /* ---------- Rutas ---------- */
  let turno = 0;
  function mostrarRuta(nueva: FormaRuta | null) {
    const previa = forma;
    turno += 1;
    if (!nueva || !previa || !listo || quietud.matches || previa.puntos.length !== nueva.puntos.length) { forma = nueva; rehacer(); return; }
    const mio = turno;
    const inicio = performance.now();
    const transformar = (ahora: number) => {
      if (mio !== turno || signal.aborted) return;
      const parte = limitar((ahora - inicio) / 750);
      const suave = 1 - (1 - parte) ** 4;
      forma = parte < 1 ? { avances: nueva.avances, puntos: previa.puntos.map(([x, y], i): Punto => [x + (nueva.puntos[i][0] - x) * suave, y + (nueva.puntos[i][1] - y) * suave]) } : nueva;
      construir(true);
      if (parte < 1) requestAnimationFrame(transformar);
    };
    transformar(inicio);
  }

  /* ---------- Arranque ---------- */
  let cola = 0;
  const tituloListo = () => Boolean(raiz.querySelector('.sd-titular')?.textContent?.trim());
  function rehacer() {
    if (!listo) return;
    cancelAnimationFrame(cola);
    cola = requestAnimationFrame(() => {
      // Al cambiar de idioma el título queda vacío un momento: se espera al nuevo.
      if (tituloListo() || tramos.length === 0) construir();
    });
  }
  function aplicarPreferencia() {
    raiz.toggleAttribute('data-mueve', !quietud.matches);
    if (quietud.matches) { cancelAnimationFrame(cuadro); cuadro = 0; largo = null; for (const animacion of raiz.getAnimations({ subtree: true })) animacion.cancel(); limpiar(); }
    rehacer();
    // Al volver el movimiento, la línea alcanza el lugar donde va el visitante sin esperar otro scroll.
    if (listo && !quietud.matches) requestAnimationFrame(() => { if (!signal.aborted) caminar(); });
  }

  let letrasListas = false;
  let vencido = false;
  function empezar() {
    if (listo || signal.aborted || !letrasListas || (!tituloListo() && !vencido)) return;
    listo = true;
    paseoInicial = window.scrollY < window.innerHeight * 0.5;
    construir();
    if (!paseoInicial && !quietud.matches) { largo = largoEnScroll(marcas, window.scrollY); pintar(); }
    caminar();
  }
  const plazo = window.setTimeout(() => { vencido = true; letrasListas = true; empezar(); }, ESPERA_TITULO_MS);
  // Las letras deciden dónde queda cada línea del título, así que el camino las espera.
  void Promise.allSettled(['800 80px', '300 80px'].map((letra) => document.fonts.load(`${letra} "Bricolage Grotesque Variable"`))).then(() => { letrasListas = true; empezar(); });
  void document.fonts.ready.then(rehacer);

  raiz.toggleAttribute('data-mueve', !quietud.matches);
  quietud.addEventListener('change', aplicarPreferencia, { signal });
  window.addEventListener('scroll', () => {
    if (!listo || anchoHecho !== raiz.clientWidth) return;
    recordar();
    if (senalado && !senalado.matches(':focus-visible')) senalado = null;
    mirar();
    abrirFotos();
    caminar();
  }, { passive: true, signal });
  // La barra del navegador del teléfono aparece y desaparece al bajar: ese cambio de alto no mueve nada
  // de la página (las secciones usan svh) y rehacer el camino a cada rato lo haría saltar.
  let altoHecho = window.innerHeight;
  let anchoVentana = window.innerWidth;
  window.addEventListener('resize', () => {
    if (window.innerWidth === anchoVentana && Math.abs(window.innerHeight - altoHecho) < 140) return;
    anchoVentana = window.innerWidth;
    altoHecho = window.innerHeight;
    rehacer();
  }, { signal });
  const observadorTamano = new ResizeObserver(rehacer);
  observadorTamano.observe(raiz);
  // Lo que llega de la API o cambia de idioma puede mover elementos sin cambiar el alto de la página.
  const observadorContenido = new MutationObserver((cambios) => {
    const deContenido = cambios.some(({ target }) => !(target instanceof Element ? target : target.parentElement)?.closest('.sd-traza'));
    if (!deContenido) return;
    if (listo) rehacer(); else empezar();
  });
  observadorContenido.observe(raiz, { childList: true, characterData: true, subtree: true });
  raiz.addEventListener('animationend', ({ animationName }) => { if (animationName === 'mov-entrada-hero') rehacer(); }, { signal });

  return {
    mostrarRuta,
    destruir() {
      cierre.abort();
      window.clearTimeout(plazo);
      cancelAnimationFrame(cola);
      cancelAnimationFrame(cuadro);
      observadorTamano.disconnect();
      observadorContenido.disconnect();
    },
  };
}
