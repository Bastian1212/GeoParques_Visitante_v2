/* eslint-env node */
// API de prueba SOLO para desarrollo: sirve datos ficticios para poder levantar la app del
// visitante sin conectarse a GeoApi ni al back del visitante reales, que pueden ser producción.
// Sin dependencias externas a propósito: nada que instalar ni auditar.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { componerSenderos, leerRegistro } from '../narracion/comun.ts';
import { paraPantalla } from '../narracion/pantalla.ts';

// Fijo y no configurable: la API de prueba nunca debe quedar expuesta a la red local.
const HOST = '127.0.0.1';
const PUERTO_POR_DEFECTO = 4010;
const LIMITE_CUERPO_BYTES = 100 * 1024;

const DIR_FIXTURES = path.join(import.meta.dirname, 'fixtures');
const DIR_IMAGENES = path.join(import.meta.dirname, 'imagenes');
const DIR_AUDIO = path.join(import.meta.dirname, 'audio');
const DIR_NARRACION = path.join(import.meta.dirname, '..', 'narracion');
const SENDEROS_REALES = path.join(DIR_FIXTURES, 'senderos.local.json');
const usarReales = process.env.MOCK_SENDEROS !== 'ficticios' && fs.existsSync(SENDEROS_REALES);

const puerto = leerPuerto(process.env.MOCK_API_PORT);

// Simula una caída de GeoApi (G02), solo en /api/: «colgada» no contesta nunca, «error» responde 503 y
// «sin-base» responde 400, como el back real cuando pierde MongoDB. El espejo sigue disponible.
const CAIDA_G02 = process.env.MOCK_G02 || '';
if (!['', 'colgada', 'error', 'sin-base'].includes(CAIDA_G02)) {
  throw new Error(`MOCK_G02 inválido: "${CAIDA_G02}". Usa colgada, error o sin-base.`);
}
const ORIGEN_PROPIO = `http://${HOST}:${puerto}`;

// Solo el front que corre en esta máquina puede leer las respuestas: a cualquier otro origen
// no se le envía Access-Control-Allow-Origin y el navegador bloquea la lectura.
const ORIGEN_LOCAL = /^http:\/\/(localhost|127\.0\.0\.1)(:\d{1,5})?$/;

// El back real usa ObjectId de MongoDB; validar el formato aquí hace visibles en desarrollo
// los ids mal armados (p. ej. "undefined") en vez de devolver datos igual.
const ID_MONGO = /^[0-9a-f]{24}$/i;
const IDIOMA = /^(es|en)$/;
const CLAVE_TARJETA = /^[AB]-(es|en)$/;
const ARCHIVO_IMAGEN = /^[\w-]+\.(jpe?g|png|webp)$/i;

const ARCHIVO_AUDIO = /^[\w-]+\.mp3$/i;
const TIPOS_AUDIO = { '.mp3': 'audio/mpeg' };

const TIPOS_IMAGEN = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
};

function leerPuerto(valor) {
  if (valor === undefined || valor === '') return PUERTO_POR_DEFECTO;
  const numero = Number(valor);
  if (!Number.isInteger(numero) || numero < 1 || numero > 65535) {
    throw new Error(`MOCK_API_PORT inválido: "${valor}". Debe ser un entero entre 1 y 65535.`);
  }
  return numero;
}

// Los fixtures traen las URLs de imagen con el puerto por defecto para que se lean tal cual;
// si se usa otro puerto se reescriben al cargar para que las imágenes sigan resolviendo.
function cargarFixture(nombre) {
  const ruta = path.join(DIR_FIXTURES, `${nombre}.json`);
  const texto = fs
    .readFileSync(ruta, 'utf8')
    .replaceAll(`http://${HOST}:${PUERTO_POR_DEFECTO}`, ORIGEN_PROPIO);
  try {
    return JSON.parse(texto);
  } catch (error) {
    throw new Error(`Fixture con JSON inválido: ${ruta}`, { cause: error });
  }
}

// Las imágenes y los audios se leen una vez al arrancar y se sirven desde esta lista cerrada: el nombre que
// llega en la URL nunca se concatena a una ruta del disco, así "../" no permite salir de la carpeta.
function cargarArchivos(carpeta, tipos, nombreValido) {
  const archivos = new Map();
  for (const nombre of fs.readdirSync(carpeta)) {
    const tipo = tipos[path.extname(nombre).toLowerCase()];
    if (tipo && nombreValido.test(nombre)) {
      archivos.set(nombre, { tipo, contenido: fs.readFileSync(path.join(carpeta, nombre)) });
    }
  }
  return archivos;
}

// Los senderos reales se arman igual que al publicarlos: con los relatos y la historia de dev/narracion.
function cargarSenderosReales() {
  const en = (nombre) => path.join(DIR_NARRACION, nombre);
  return paraPantalla(componerSenderos({ senderos: SENDEROS_REALES, relatos: en('relatos.json'), historia: en('historia.json') }));
}

const datos = {
  fichas: cargarFixture('fichas'),
  arboles: cargarFixture('arboles'),
  arbolesNoHabilitados: cargarFixture('arboles-no-habilitados'),
  fichasInformativas: cargarFixture('fichas-informativas'),
  totems: cargarFixture('totems'),
  // fixtures/senderos.local.json (datos reales, no versionado; ver senderos-geoar.mjs) reemplaza
  // a los senderos ficticios mientras exista, salvo con MOCK_SENDEROS=ficticios.
  senderos: usarReales ? cargarSenderosReales() : cargarFixture('senderos'),
  miradores: cargarFixture('miradores'),
  portadaInicial: cargarFixture('portada-inicial'),
  tarjetasIniciales: cargarFixture('tarjetas-iniciales'),
  eventos: cargarFixture('eventos'),
  opcionesDiscapacidad: cargarFixture('opciones-discapacidad'),
};
const imagenes = cargarArchivos(DIR_IMAGENES, TIPOS_IMAGEN, ARCHIVO_IMAGEN);
const audios = cargarArchivos(DIR_AUDIO, TIPOS_AUDIO, ARCHIVO_AUDIO);

// Voces ya grabadas (dev/narracion/salida): «es/<id>» → nombre con que se sirven aquí.
const voces = new Map();
if (usarReales) {
  const salida = path.join(DIR_NARRACION, 'salida');
  for (const [clave, archivo] of Object.entries(leerRegistro(salida).vigentes)) {
    const nombre = archivo.replaceAll('/', '-');
    if (!ARCHIVO_AUDIO.test(nombre) || !fs.existsSync(path.join(salida, archivo))) continue;
    audios.set(nombre, { tipo: 'audio/mpeg', contenido: fs.readFileSync(path.join(salida, archivo)) });
    voces.set(clave, nombre);
  }
}

// Desde el teléfono la app entra por ngrok: ahí los audios van por el mismo túnel y el proxy de Vite.
const TUNEL = /^[a-z0-9-]+\.ngrok-free\.(app|dev)$/;
const baseDeAudios = ({ headers }) => (TUNEL.test(headers['x-forwarded-host'] ?? '') ? `https://${headers['x-forwarded-host']}/__api/recursos` : ORIGEN_PROPIO);
function senderosConVoz(req) {
  if (voces.size === 0) return datos.senderos;
  const conVoz = (relato) => {
    const audio = Object.fromEntries(['es', 'en'].filter((idioma) => voces.has(`${idioma}/${relato._id}`))
      .map((idioma) => [idioma, `${baseDeAudios(req)}/audio/${voces.get(`${idioma}/${relato._id}`)}`]));
    return Object.keys(audio).length ? { ...relato, audio } : relato;
  };
  return datos.senderos.map((s) => ({ ...s, stops: s.stops.map(conVoz), interludes: s.interludes.map(conVoz) }));
}

const buscarPorId = (lista, id) => lista.find((documento) => documento._id === id);

class ErrorHttp extends Error {
  constructor(codigo, mensaje) {
    super(mensaje);
    this.codigo = codigo;
  }
}

// `params` asocia cada parámetro de la ruta con la expresión que debe cumplir (si no, 400).
// Un `responder` que devuelve undefined significa "no existe" (404).
function ruta(metodo, plantilla, responder, params = {}) {
  const nombres = [];
  const patron = plantilla.replace(/:(\w+)/g, (_, nombre) => {
    nombres.push(nombre);
    return '([^/]+)';
  });
  return { metodo, regex: new RegExp(`^${patron}$`), nombres, responder, params };
}

// Los POST del back del visitante solo registran datos: aquí se aceptan y se descartan sin
// guardarlos. El front lee `status === true` para mostrar el aviso de éxito.
const aceptarYDescartar = () => ({ codigo: 201, cuerpo: { ok: true, status: true } });

const rutas = [
  // GeoApi: `${VITE_BACKEND_URL}/api`
  ruta('GET', '/api/arboles-habilitados', () => datos.arboles),
  // Como la API real: la lista completa trae también los que el mapa general no muestra.
  ruta('GET', '/api/arboles', () => [...datos.arboles, ...datos.arbolesNoHabilitados]),
  ruta('GET', '/api/arboles-filter-ficha/:id', ({ id }) => datos.arboles.filter((arbol) => arbol.treeCard === id), { id: ID_MONGO }),
  ruta('GET', '/api/fichas', () => datos.fichas),
  ruta('GET', '/api/fichas/:id', ({ id }) => buscarPorId(datos.fichas, id), { id: ID_MONGO }),
  ruta('GET', '/api/ficha-informativa-habilitados', () => datos.fichasInformativas),
  ruta('GET', '/api/totems', () => datos.totems),
  ruta('GET', '/api/viewpointcard', () => datos.miradores),
  ruta('GET', '/api/senderos', (_, req) => senderosConVoz(req)),
  ruta('GET', '/api/senderos/:id', ({ id }) => buscarPorId(datos.senderos, id), { id: ID_MONGO }),

  // Back del visitante: `${VITE_BACKEND_URL3}/api-geo-info`
  ruta('GET', '/api-geo-info/info-vista-inicial/portada-inicial/:idioma', ({ idioma }) => datos.portadaInicial[idioma], { idioma: IDIOMA }),
  // Los componentes leen data.data[0], por eso la tarjeta va dentro de un arreglo.
  ruta('GET', '/api-geo-info/info-vista-inicial/tarjeta-inicial/:clave', ({ clave }) => [datos.tarjetasIniciales[clave]], { clave: CLAVE_TARJETA }),
  // El Geo-Blog lee data.data como objeto: es la misma tarjeta, buscada por su _id.
  ruta('GET', '/api-geo-info/info-vista-inicial/tarjeta-inicial-id/:id', ({ id }) => buscarPorId(Object.values(datos.tarjetasIniciales), id), { id: ID_MONGO }),
  ruta('GET', '/api-geo-info/eventos-habilitados', () => datos.eventos),
  ruta('GET', '/api-geo-info/eventos/:id', ({ id }) => buscarPorId(datos.eventos, id), { id: ID_MONGO }),
  // El front la pide al montar pero ningún componente lee su contenido: se desconoce la forma
  // de cada filtro, así que se responde vacía en vez de inventar campos.
  ruta('GET', '/api-geo-info/config-map/filtros', () => []),
  ruta('GET', '/api-geo-info/sistema-encuesta-inicial-opciones-dis', () => datos.opcionesDiscapacidad),
  ruta('POST', '/api-geo-info/track-sistema', aceptarYDescartar),
  ruta('POST', '/api-geo-info/sugerencia', aceptarYDescartar),
  ruta('POST', '/api-geo-info/seguimiento-ingreso', aceptarYDescartar),
  ruta('POST', '/api-geo-info/reporte-fallo-visitante', aceptarYDescartar),
  ruta('POST', '/api-geo-info/encuesta-inicial', aceptarYDescartar),
];

function aplicarCors(req, res) {
  res.setHeader('Vary', 'Origin');
  const origen = req.headers.origin;
  if (!origen || !ORIGEN_LOCAL.test(origen)) return false;
  res.setHeader('Access-Control-Allow-Origin', origen);
  return true;
}

// `status` replica la convención del back real: el front devuelve error.response.data.status
// y solo abre la ficha o muestra el éxito cuando no es false.
function enviarJson(res, codigo, cuerpo, encabezados = {}) {
  const texto = JSON.stringify(cuerpo);
  res.writeHead(codigo, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(texto),
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
    ...encabezados,
  });
  res.end(texto);
}

function enviarError(res, codigo, mensaje, encabezados) {
  enviarJson(res, codigo, { status: false, error: mensaje }, encabezados);
}

function leerCuerpo(req) {
  return new Promise((resolve, reject) => {
    if (Number(req.headers['content-length'] ?? 0) > LIMITE_CUERPO_BYTES) {
      reject(new ErrorHttp(413, 'El cuerpo supera el límite de 100 KB'));
      return;
    }
    const partes = [];
    let total = 0;
    let excedido = false;
    req.on('data', (parte) => {
      if (excedido) return;
      total += parte.length;
      // Cubre cuerpos sin Content-Length (chunked) o con un largo declarado falso.
      if (total > LIMITE_CUERPO_BYTES) {
        excedido = true;
        reject(new ErrorHttp(413, 'El cuerpo supera el límite de 100 KB'));
        return;
      }
      partes.push(parte);
    });
    req.on('end', () => resolve(Buffer.concat(partes).toString('utf8')));
    req.on('error', reject);
  });
}

// Se valida que el cuerpo sea JSON aunque no se guarde, para que el mock falle igual que un
// back real si el front cambia el formato. Nunca se registra su contenido: puede traer la
// ubicación o el correo del visitante.
async function validarCuerpoJson(req) {
  const tipo = (req.headers['content-type'] ?? '').toLowerCase();
  if (!tipo.startsWith('application/json')) {
    throw new ErrorHttp(415, 'Se espera Content-Type: application/json');
  }
  const texto = await leerCuerpo(req);
  try {
    JSON.parse(texto);
  } catch {
    // El mensaje de JSON.parse incluye un trozo del cuerpo: no se propaga ni se registra.
    throw new ErrorHttp(400, 'El cuerpo no es JSON válido');
  }
}

function servirImagen(res, nombre) {
  const imagen = ARCHIVO_IMAGEN.test(nombre) ? imagenes.get(nombre) : undefined;
  if (!imagen) {
    enviarError(res, 404, 'Imagen no encontrada');
    return;
  }
  res.writeHead(200, {
    'Content-Type': imagen.tipo,
    'Content-Length': imagen.contenido.length,
    'X-Content-Type-Options': 'nosniff',
  });
  res.end(imagen.contenido);
}

// Safari solo reproduce audio si el servidor responde pedidos parciales (Range).
function servirAudio(req, res, nombre) {
  const audio = audios.get(nombre);
  if (!audio) {
    enviarError(res, 404, 'Audio no encontrado');
    return;
  }
  const { tipo, contenido } = audio;
  const encabezados = { 'Content-Type': tipo, 'Accept-Ranges': 'bytes', 'X-Content-Type-Options': 'nosniff' };
  const pedido = /^bytes=(\d+)-(\d*)$/.exec(req.headers.range ?? '');
  if (!pedido) {
    res.writeHead(200, { ...encabezados, 'Content-Length': contenido.length });
    res.end(contenido);
    return;
  }
  const desde = Number(pedido[1]);
  const hasta = Math.min(pedido[2] === '' ? Infinity : Number(pedido[2]), contenido.length - 1);
  if (desde > hasta) {
    res.writeHead(416, { ...encabezados, 'Content-Range': `bytes */${contenido.length}` });
    res.end();
    return;
  }
  res.writeHead(206, { ...encabezados, 'Content-Range': `bytes ${desde}-${hasta}/${contenido.length}`, 'Content-Length': hasta - desde + 1 });
  res.end(contenido.subarray(desde, hasta + 1));
}

async function atender(req, res, rutaPedida) {
  const origenPermitido = aplicarCors(req, res);

  if (req.method === 'OPTIONS') {
    if (origenPermitido) {
      res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type, apikey');
      res.setHeader('Access-Control-Max-Age', '600');
    }
    res.writeHead(204);
    res.end();
    return;
  }

  if (rutaPedida.startsWith('/imagenes/')) {
    if (req.method !== 'GET') {
      enviarError(res, 405, 'Método no permitido', { Allow: 'GET' });
      return;
    }
    servirImagen(res, rutaPedida.slice('/imagenes/'.length));
    return;
  }

  if (rutaPedida.startsWith('/audio/') && req.method === 'GET') {
    servirAudio(req, res, rutaPedida.slice('/audio/'.length));
    return;
  }

  // Imita la API REST de Supabase (arreglo directo, con clave) para probar esa fuente sin salir de aquí.
  if (rutaPedida === '/rest/v1/senderos' && req.method === 'GET') {
    if (req.headers.apikey) enviarJson(res, 200, senderosConVoz(req));
    else enviarError(res, 401, 'Falta la cabecera apikey');
    return;
  }

  // El espejo de G02 en Supabase: una fila por consulta, con la lista en `datos`.
  if (rutaPedida === '/rest/v1/espejo_g02' && req.method === 'GET') {
    if (!req.headers.apikey) { enviarError(res, 401, 'Falta la cabecera apikey'); return; }
    const recurso = /^eq\.([a-z-]+)$/.exec(new URL(req.url, ORIGEN_PROPIO).searchParams.get('recurso') ?? '')?.[1];
    const lista = rutas.find(({ metodo, regex, nombres }) => metodo === 'GET' && nombres.length === 0 && regex.test(`/api/${recurso}`));
    enviarJson(res, 200, lista ? [{ datos: lista.responder({}, req) }] : []);
    return;
  }

  if (CAIDA_G02 && rutaPedida.startsWith('/api/')) {
    if (CAIDA_G02 === 'colgada') return;
    enviarError(res, CAIDA_G02 === 'error' ? 503 : 400, 'Caída simulada de G02');
    return;
  }

  const coincidencias = rutas
    .map((definicion) => ({ definicion, resultado: definicion.regex.exec(rutaPedida) }))
    .filter(({ resultado }) => resultado !== null);

  if (coincidencias.length === 0) {
    enviarError(res, 404, 'Ruta no encontrada');
    return;
  }

  const coincidencia = coincidencias.find(({ definicion }) => definicion.metodo === req.method);
  if (!coincidencia) {
    const permitidos = [...new Set(coincidencias.map(({ definicion }) => definicion.metodo))].join(', ');
    enviarError(res, 405, 'Método no permitido', { Allow: permitidos });
    return;
  }

  const { definicion, resultado } = coincidencia;
  const params = Object.fromEntries(definicion.nombres.map((nombre, i) => [nombre, resultado[i + 1]]));
  for (const [nombre, valor] of Object.entries(params)) {
    if (!definicion.params[nombre]?.test(valor)) {
      enviarError(res, 400, `Parámetro inválido: ${nombre}`);
      return;
    }
  }

  if (definicion.metodo === 'POST') {
    await validarCuerpoJson(req);
    const { codigo, cuerpo } = definicion.responder(params);
    enviarJson(res, codigo, cuerpo);
    return;
  }

  const contenido = definicion.responder(params, req);
  if (contenido === undefined) {
    enviarError(res, 404, 'Recurso no encontrado');
    return;
  }
  enviarJson(res, 200, { status: true, data: contenido });
}

const servidor = http.createServer((req, res) => {
  // Solo la ruta, sin query string: el log no debe guardar datos que el front pudiera mandar ahí.
  const sinQuery = req.url.split('?')[0];
  const rutaPedida = sinQuery.length > 1 ? sinQuery.replace(/\/+$/, '') : sinQuery;

  res.on('finish', () => console.log(`${req.method} ${rutaPedida} -> ${res.statusCode}`));

  atender(req, res, rutaPedida).catch((error) => {
    if (res.headersSent) {
      console.error(`Error tras enviar la respuesta de ${req.method} ${rutaPedida}:`, error);
      res.destroy(error);
      return;
    }
    if (error instanceof ErrorHttp) {
      // Tras un 413 el resto del cuerpo no se lee: cerrar la conexión evita reutilizarla a medias.
      const encabezados = error.codigo === 413 ? { Connection: 'close' } : {};
      enviarError(res, error.codigo, error.message, encabezados);
      return;
    }
    // El detalle completo queda en la consola local; al cliente solo le llega un mensaje genérico.
    console.error(`Error interno en ${req.method} ${rutaPedida}:`, error);
    enviarError(res, 500, 'Error interno del servidor de prueba');
  });
});

servidor.on('error', (error) => {
  console.error(`No se pudo iniciar la API de prueba en ${ORIGEN_PROPIO}: ${error.message}`);
  process.exit(1);
});

servidor.listen(puerto, HOST, () => {
  console.log(`API de prueba (solo desarrollo) escuchando en ${ORIGEN_PROPIO}`);
  if (CAIDA_G02) console.log(`G02 caído a propósito (${CAIDA_G02}): /api/ no entrega datos.`);
  console.log(`Fichas: ${datos.fichas.length} · Árboles: ${datos.arboles.length} · Imágenes: ${imagenes.size} · Audios: ${audios.size}`);
});
