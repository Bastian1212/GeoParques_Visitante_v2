/* eslint-env node */
// API de prueba SOLO para desarrollo: sirve datos ficticios para poder levantar la app del
// visitante sin conectarse a GeoApi ni al back del visitante reales, que pueden ser producción.
// Sin dependencias externas a propósito: nada que instalar ni auditar.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';

// Fijo y no configurable: la API de prueba nunca debe quedar expuesta a la red local.
const HOST = '127.0.0.1';
const PUERTO_POR_DEFECTO = 4010;
const LIMITE_CUERPO_BYTES = 100 * 1024;

const DIR_FIXTURES = path.join(import.meta.dirname, 'fixtures');
const DIR_IMAGENES = path.join(import.meta.dirname, 'imagenes');

const puerto = leerPuerto(process.env.MOCK_API_PORT);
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

// Las imágenes se leen una vez al arrancar y se sirven desde esta lista cerrada: el nombre que
// llega en la URL nunca se concatena a una ruta del disco, así "../" no permite salir de la carpeta.
function cargarImagenes() {
  const imagenes = new Map();
  for (const nombre of fs.readdirSync(DIR_IMAGENES)) {
    const tipo = TIPOS_IMAGEN[path.extname(nombre).toLowerCase()];
    if (tipo && ARCHIVO_IMAGEN.test(nombre)) {
      imagenes.set(nombre, { tipo, contenido: fs.readFileSync(path.join(DIR_IMAGENES, nombre)) });
    }
  }
  return imagenes;
}

const datos = {
  fichas: cargarFixture('fichas'),
  arboles: cargarFixture('arboles'),
  fichasInformativas: cargarFixture('fichas-informativas'),
  totems: cargarFixture('totems'),
  // fixtures/senderos.local.json (datos reales, no versionado; ver senderos-geoar.mjs) reemplaza
  // a los senderos ficticios mientras exista.
  senderos: cargarFixture(fs.existsSync(path.join(DIR_FIXTURES, 'senderos.local.json')) ? 'senderos.local' : 'senderos'),
  miradores: cargarFixture('miradores'),
  portadaInicial: cargarFixture('portada-inicial'),
  tarjetasIniciales: cargarFixture('tarjetas-iniciales'),
  eventos: cargarFixture('eventos'),
  opcionesDiscapacidad: cargarFixture('opciones-discapacidad'),
};
const imagenes = cargarImagenes();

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
  ruta('GET', '/api/arboles-filter-ficha/:id', ({ id }) => datos.arboles.filter((arbol) => arbol.treeCard === id), { id: ID_MONGO }),
  ruta('GET', '/api/fichas', () => datos.fichas),
  ruta('GET', '/api/fichas/:id', ({ id }) => buscarPorId(datos.fichas, id), { id: ID_MONGO }),
  ruta('GET', '/api/ficha-informativa-habilitados', () => datos.fichasInformativas),
  ruta('GET', '/api/totems', () => datos.totems),
  ruta('GET', '/api/viewpointcard', () => datos.miradores),
  ruta('GET', '/api/senderos', () => datos.senderos),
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

async function atender(req, res, rutaPedida) {
  const origenPermitido = aplicarCors(req, res);

  if (req.method === 'OPTIONS') {
    if (origenPermitido) {
      res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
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

  const contenido = definicion.responder(params);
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
  console.log(`Fichas: ${datos.fichas.length} · Árboles: ${datos.arboles.length} · Imágenes: ${imagenes.size}`);
});
