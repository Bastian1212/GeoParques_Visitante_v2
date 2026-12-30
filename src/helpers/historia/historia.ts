import type { Idioma } from '../rutas/ruta.ts';

type Bilingue = Record<Idioma, string>;

/** Un capítulo tal como está escrito en capitulos.json. */
export interface CapituloEscrito {
  id: string;
  /** Fecha que se muestra sobre la foto, o null si las fuentes no dan una segura. */
  anio: Bilingue | null;
  nombre: Bilingue;
  relato: Bilingue;
  /** Color de fondo: cambia con la época. */
  tono: 'liquen' | 'claro' | 'ambar' | 'bosque';
  foto: {
    /** Archivo en src/assets/historia. */
    archivo: string;
    /** Qué se ve y dónde: varias no son del jardín y hay que decirlo. */
    pie: Bilingue;
    /** null si no se conoce. */
    autor: string | null;
    /** null si es de dominio público. */
    licencia: string | null;
    urlLicencia: string | null;
    urlFicha: string | null;
    /** Punto de la foto que no se debe cortar (object-position). */
    foco?: string;
  };
}

export interface CapituloHistoria extends Omit<CapituloEscrito, 'anio' | 'nombre' | 'relato' | 'foto'> {
  anio: string | null;
  nombre: string;
  relato: string;
  foto: Omit<CapituloEscrito['foto'], 'pie'> & { pie: string };
}

export const capitulosEn = (capitulos: readonly CapituloEscrito[], idioma: Idioma): CapituloHistoria[] =>
  capitulos.map(({ anio, nombre, relato, foto, ...resto }) => ({
    ...resto, anio: anio?.[idioma] ?? null, nombre: nombre[idioma], relato: relato[idioma], foto: { ...foto, pie: foto.pie[idioma] },
  }));

/** Id e idioma de una grabación guardada en la app: `…/voz/es/<id>-<huella>.mp3`. */
export function vocesPorId(archivos: Record<string, string>, idioma: Idioma): Map<string, string> {
  const voces = new Map<string, string>();
  for (const [ruta, url] of Object.entries(archivos)) {
    const partes = /\/voz\/(es|en)\/([0-9a-f]{24})-[0-9a-f]{8}\.mp3$/.exec(ruta);
    if (partes?.[1] === idioma) voces.set(partes[2], url);
  }
  return voces;
}

// A paso de lectura en voz alta, las grabaciones van a unos 15 caracteres por segundo.
const CARACTERES_POR_MINUTO = 900;
export const minutosDeEscucha = (capitulos: readonly { relato: string }[]) =>
  Math.max(1, Math.round(capitulos.reduce((total, { relato }) => total + relato.length, 0) / CARACTERES_POR_MINUTO));
