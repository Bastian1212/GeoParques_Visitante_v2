/**
 * Lista que entrega una API, sin elementos vacíos. Una respuesta con otra forma se trata como
 * falla: guardarla tal cual botaría la pantalla al recorrerla.
 */
export function listaApi<T extends object>(respuesta: unknown): T[] {
  const datos = respuesta && typeof respuesta === 'object' && 'data' in respuesta ? respuesta.data : undefined;
  if (!Array.isArray(datos)) throw new Error('respuesta-invalida');
  return datos.filter((dato): dato is T => dato !== null && typeof dato === 'object');
}
