import { esUrlSegura } from './ruta.ts';

// Las rutas narradas pueden venir de Supabase (API REST pública, solo lectura) o, si no está
// configurado, de la API de siempre. Se usa fetch directo: para una consulta no hace falta el SDK.

export interface FuenteSupabase { url: string; clave: string }

const COLUMNAS = '_id,name,description,difficulty,distance,duration,translations,path,stops,interludes';

/** Configuración de Supabase, o null si falta o no es válida. */
export function fuenteSupabase(url: unknown, clave: unknown): FuenteSupabase | null {
  const direccion = typeof url === 'string' ? url.trim() : '';
  const publicable = typeof clave === 'string' ? clave.trim() : '';
  if (!direccion && !publicable) return null;
  // Una clave secreta en el navegador la vería cualquiera: no se usa nunca.
  if (!esUrlSegura(direccion) || !publicable || publicable.startsWith('sb_secret_')) {
    console.error('[rutas] VITE_SUPABASE_URL o VITE_SUPABASE_PUBLISHABLE_KEY no son válidas: se usa la API de siempre.');
    return null;
  }
  return { url: new URL(direccion).origin, clave: publicable };
}

export async function pedirSenderosSupabase({ url, clave }: FuenteSupabase, pedir: typeof fetch = fetch): Promise<unknown> {
  const respuesta = await pedir(`${url}/rest/v1/senderos?select=${COLUMNAS}&publicado=is.true&order=_id`, {
    headers: { apikey: clave },
    credentials: 'omit',
    // Seguir una redirección podría llevar la clave a otro servidor.
    redirect: 'error',
  });
  if (!respuesta.ok) throw new Error(`Supabase respondió ${respuesta.status} al pedir las rutas`);
  return respuesta.json();
}
