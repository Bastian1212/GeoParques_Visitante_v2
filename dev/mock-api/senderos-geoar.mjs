/* eslint-env node */
// Convierte un export de senderos de GeoAR (dev/fotos/salida/senderos-geoar-*.json) al formato
// de /api/senderos y lo deja en fixtures/senderos.local.json, que la API de prueba usa en vez de
// los senderos ficticios mientras exista. El archivo no se versiona: son datos reales.
//
//   node dev/mock-api/senderos-geoar.mjs dev/fotos/salida/senderos-geoar-AAAAMMDD-HHMMSS.json
//
// Solo lee el export y escribe un archivo local; no se conecta a ninguna base. Ese mismo archivo es
// el que se importa a GeoParques, así que las limpiezas se hacen aquí: lo que se prueba es lo que
// se publica.
import fs from 'node:fs';
import path from 'node:path';

const entrada = process.argv[2];
if (!entrada) {
  console.error('Uso: node dev/mock-api/senderos-geoar.mjs <export de senderos de GeoAR>');
  process.exit(1);
}
const salida = path.join(import.meta.dirname, 'fixtures', 'senderos.local.json');
// El original dice «Especies Amenazas» en el nombre de un sendero y en uno de sus textos.
const exportado = JSON.parse(fs.readFileSync(entrada, 'utf8').replaceAll('Especies Amenazas', 'Especies Amenazadas'));
if (!Array.isArray(exportado.senderos)) throw new Error(`${entrada} no trae una lista "senderos".`);

// Senderos que no se publican, con su motivo.
const EXCLUIDOS = {
  '64e96567c1bc6327bf026011': 'es del Campus Miraflores, no del jardín, y no tiene inglés',
};
// «Punto 2: Alerce…» → «Alerce…»: la app ya numera las paradas. Solo se quita si el número calza con
// el orden; si no calza, el dato está raro y conviene verlo.
const sinNumero = (nombre, orden) => {
  const calce = /^(?:Punto|Point)\s+(\d+)\s*:\s*(\S.*)$/s.exec(nombre);
  return calce && Number(calce[1]) === orden ? calce[2] : nombre;
};
const nombreDeParada = (nombre, orden) => Object.fromEntries(Object.entries(textos(nombre)).map(([idioma, valor]) => [idioma, sinNumero(valor, orden)]));

// El largo se mide sobre el trazado: el que trae GeoAR no calza (dice 1,7 km donde hay 0,8).
const RADIO_TIERRA_M = 6371000;
const metrosEntre = ([lngA, latA], [lngB, latB]) => {
  const rad = (grados) => (grados * Math.PI) / 180;
  const h = Math.sin(rad(latB - latA) / 2) ** 2 + Math.cos(rad(latA)) * Math.cos(rad(latB)) * Math.sin(rad(lngB - lngA) / 2) ** 2;
  return 2 * RADIO_TIERRA_M * Math.asin(Math.sqrt(h));
};
const kilometros = (trazado) => Math.round(trazado.reduce((total, punto, i) => (i === 0 ? 0 : total + metrosEntre(trazado[i - 1], punto)), 0) / 100) / 10;

const textos = (valor) => {
  const resultado = {};
  for (const idioma of ['es', 'en']) if (typeof valor?.[idioma] === 'string' && valor[idioma].trim()) resultado[idioma] = valor[idioma];
  return resultado;
};
// GeoAR guarda solo nombres de archivo; sin una URL https la app no puede mostrarlas.
const urlsDeImagen = (lista) => (Array.isArray(lista) ? lista.filter((x) => typeof x === 'string' && /^https:\/\//.test(x)) : []);

let imagenesSinUrl = 0;
const senderos = exportado.senderos.filter((s) => !Object.hasOwn(EXCLUIDOS, s._id)).map((s) => {
  const traduccion = { ...(s.nombre?.en ? { name: s.nombre.en } : {}), ...(s.descripcion?.en ? { description: s.descripcion.en } : {}) };
  return {
    _id: s._id,
    name: s.nombre?.es ?? '',
    difficulty: s.dificultad?.es,
    distance: { value: kilometros(s.trazado), unit: 'km' },
    duration: s.duracion ? { value: s.duracion.valor, unit: s.duracion.unidad } : undefined,
    description: s.descripcion?.es,
    ...(Object.keys(traduccion).length ? { translations: { en: traduccion } } : {}),
    path: { type: 'LineString', coordinates: s.trazado },
    stops: s.paradas.map((p) => {
      const imagenes = urlsDeImagen(p.imagenes);
      imagenesSinUrl += (p.imagenes?.length ?? 0) - imagenes.length;
      return {
        _id: p._id,
        order: Number(p.orden),
        name: nombreDeParada(p.nombre, Number(p.orden)),
        story: textos(p.texto),
        geometry: { type: 'Point', coordinates: p.punto },
        ...(imagenes.length ? { images: imagenes } : {}),
      };
    }),
  };
});

fs.writeFileSync(salida, `${JSON.stringify(senderos, null, 2)}\n`);
console.log(`${senderos.length} senderos → ${path.relative(process.cwd(), salida)}`);
for (const s of senderos) console.log(`  ${s._id}  ${s.stops.length} paradas  ${s.distance.value} km  ${s.name}`);
for (const s of exportado.senderos) if (Object.hasOwn(EXCLUIDOS, s._id)) console.log(`  Fuera: «${s.nombre?.es}» (${EXCLUIDOS[s._id]}).`);
if (imagenesSinUrl) console.log(`${imagenesSinUrl} imágenes quedaron fuera: GeoAR solo trae el nombre del archivo.`);
console.log('Reinicia la API de prueba para que los use. Borra el archivo para volver a los senderos ficticios.');
