/* eslint-env node */
// Convierte un export de senderos de GeoAR (dev/fotos/salida/senderos-geoar-*.json) al formato
// de /api/senderos y lo deja en fixtures/senderos.local.json, que la API de prueba usa en vez de
// los senderos ficticios mientras exista. El archivo no se versiona: son datos reales.
//
//   node dev/mock-api/senderos-geoar.mjs dev/fotos/salida/senderos-geoar-AAAAMMDD-HHMMSS.json
//
// Solo lee el export y escribe un archivo local; no se conecta a ninguna base.
import fs from 'node:fs';
import path from 'node:path';

const entrada = process.argv[2];
if (!entrada) {
  console.error('Uso: node dev/mock-api/senderos-geoar.mjs <export de senderos de GeoAR>');
  process.exit(1);
}
const salida = path.join(import.meta.dirname, 'fixtures', 'senderos.local.json');
const exportado = JSON.parse(fs.readFileSync(entrada, 'utf8'));
if (!Array.isArray(exportado.senderos)) throw new Error(`${entrada} no trae una lista "senderos".`);

const textos = (valor) => {
  const resultado = {};
  for (const idioma of ['es', 'en']) if (typeof valor?.[idioma] === 'string' && valor[idioma].trim()) resultado[idioma] = valor[idioma];
  return resultado;
};
// GeoAR guarda solo nombres de archivo; sin una URL https la app no puede mostrarlas.
const urlsDeImagen = (lista) => (Array.isArray(lista) ? lista.filter((x) => typeof x === 'string' && /^https:\/\//.test(x)) : []);

let imagenesSinUrl = 0;
const senderos = exportado.senderos.map((s) => {
  const traduccion = { ...(s.nombre?.en ? { name: s.nombre.en } : {}), ...(s.descripcion?.en ? { description: s.descripcion.en } : {}) };
  return {
    _id: s._id,
    name: s.nombre?.es ?? '',
    difficulty: s.dificultad?.es,
    distance: s.distancia ? { value: s.distancia.valor, unit: s.distancia.unidad } : undefined,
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
        name: textos(p.nombre),
        story: textos(p.texto),
        geometry: { type: 'Point', coordinates: p.punto },
        ...(imagenes.length ? { images: imagenes } : {}),
      };
    }),
  };
});

fs.writeFileSync(salida, `${JSON.stringify(senderos, null, 2)}\n`);
console.log(`${senderos.length} senderos → ${path.relative(process.cwd(), salida)}`);
for (const s of senderos) console.log(`  ${s._id}  ${s.stops.length} paradas  ${s.name}`);
if (imagenesSinUrl) console.log(`${imagenesSinUrl} imágenes quedaron fuera: GeoAR solo trae el nombre del archivo.`);
console.log('Reinicia la API de prueba para que los use. Borra el archivo para volver a los senderos ficticios.');
