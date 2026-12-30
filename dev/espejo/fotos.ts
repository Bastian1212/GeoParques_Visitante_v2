// Las fotos que G02 guarda en su propio disco se caen junto con él. Su copia vive en Supabase, en la
// carpeta g02/ del bucket de fotos, con el mismo nombre: así la dirección nueva se deduce de la antigua.
// La copia diaria (copia-diaria.sql) usa la misma regla.
export const BUCKET = 'fotos-especies';
const ARCHIVO = String.raw`([\w][\w.-]*\.(?:jpe?g|png|webp))`;
const escapar = (texto: string) => texto.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const patron = (g02: string) => new RegExp(`${escapar(g02)}/api/image/${ARCHIVO}(?=")`, 'gi');

/** Nombres de archivo de las fotos que están en el servidor de G02, sin repetir. */
export function fotosDeG02(datos: unknown, g02: string): string[] {
  return [...new Set([...JSON.stringify(datos).matchAll(patron(g02))].map((c) => c[1]))];
}

/** Los mismos datos, con la dirección de la copia en las fotos que ya la tienen. */
export function conCopias<T>(datos: T, g02: string, supabase: string, copiadas: ReadonlySet<string>): T {
  return JSON.parse(JSON.stringify(datos).replace(patron(g02), (original, archivo: string) => (copiadas.has(archivo) ? `${supabase}/storage/v1/object/public/${BUCKET}/g02/${archivo}` : original))) as T;
}

/** Tipo real según los primeros bytes: ni la extensión ni el servidor son de fiar. */
export function tipoDeImagen(b: Uint8Array): string | null {
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return 'image/jpeg';
  if (b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47) return 'image/png';
  const texto = String.fromCharCode(...b.slice(0, 12));
  return texto.startsWith('RIFF') && texto.endsWith('WEBP') ? 'image/webp' : null;
}
