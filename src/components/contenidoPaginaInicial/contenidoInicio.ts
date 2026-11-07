export interface ContenidoInicio {
  _id?: string;
  titulo: string;
  contenido: string;
  textoBoton?: string;
  botonLeerMas?: string;
  urlImagen?: string;
}

export function normalizarContenido(datos: unknown): ContenidoInicio | null {
  const entrada: unknown = Array.isArray(datos) ? datos[0] : null;
  if (!entrada || typeof entrada !== 'object') return null;
  const registro = entrada as Record<string, unknown>;
  if (typeof registro.titulo !== 'string' || typeof registro.contenido !== 'string') return null;
  return {
    titulo: registro.titulo,
    contenido: registro.contenido,
    _id: typeof registro._id === 'string' ? registro._id : undefined,
    textoBoton: typeof registro.textoBoton === 'string' ? registro.textoBoton : undefined,
    botonLeerMas: typeof registro.botonLeerMas === 'string' ? registro.botonLeerMas : undefined,
    urlImagen: typeof registro.urlImagen === 'string' ? registro.urlImagen : undefined,
  };
}

export function fechaEvento(valor: unknown, idioma: string): { dia: string; mes: string } | null {
  if (typeof valor !== 'string' || !valor) return null;
  const soloFecha = /^\d{4}-\d{2}-\d{2}$/.test(valor);
  const fecha = new Date(soloFecha ? `${valor}T12:00:00Z` : valor);
  if (!Number.isFinite(fecha.getTime())) return null;
  if (soloFecha && fecha.toISOString().slice(0, 10) !== valor) return null;
  const opciones = { timeZone: 'America/Santiago' };
  return {
    dia: new Intl.DateTimeFormat(idioma, { ...opciones, day: 'numeric' }).format(fecha),
    mes: new Intl.DateTimeFormat(idioma, { ...opciones, month: 'short' }).format(fecha).toLocaleLowerCase(idioma),
  };
}
