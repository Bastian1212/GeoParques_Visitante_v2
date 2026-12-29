import { fuenteSupabase } from '../helpers/rutas/fuente.ts';

/** Proyecto de Supabase con los senderos y las estadísticas, o null si no está configurado. */
export const supabase = fuenteSupabase(import.meta.env.VITE_SUPABASE_URL, import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY);
