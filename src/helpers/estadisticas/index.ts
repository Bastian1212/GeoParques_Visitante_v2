import { supabase } from '../../config/supabase.ts';
import { crearRegistro } from './registro.ts';

// Al desarrollar no se cuenta nada: las pruebas ensuciarían los números. `VITE_ESTADISTICAS=1` lo activa.
const activas = supabase && (import.meta.env.PROD || import.meta.env.VITE_ESTADISTICAS === '1');

/** Un código por visita: `randomUUID` no existe en páginas sin https. */
function codigo(): string {
  if (typeof crypto.randomUUID === 'function') return crypto.randomUUID();
  const [...bytes] = crypto.getRandomValues(new Uint8Array(16));
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  return bytes.map((byte) => byte.toString(16).padStart(2, '0')).join('').replace(/^(.{8})(.{4})(.{4})(.{4})(.{12})$/, '$1-$2-$3-$4-$5');
}

const EN_MEMORIA = { getItem: () => null, setItem: () => {} };
function almacenDelNavegador() { try { return window.localStorage; } catch { return EN_MEMORIA; } }

const registro = supabase && activas ? crearRegistro({
  fuente: supabase,
  almacen: almacenDelNavegador(),
  pedir: (...pedido) => fetch(...pedido),
  // sv-SE escribe la fecha como 2026-12-29; el día es el del jardín, igual que en la tabla.
  hoy: () => new Date().toLocaleDateString('sv-SE', { timeZone: 'America/Santiago' }),
  codigo,
}) : null;

if (registro) window.addEventListener('online', () => { void registro.enviar(); });

export default registro;
