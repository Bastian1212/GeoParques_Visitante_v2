import type { Idioma } from '../rutas/ruta.ts';

type Bilingue = Record<Idioma, string>;

/** Un capítulo tal como está escrito en capitulos.json. */
export interface CapituloEscrito {
  id: string;
  /** Fecha que se muestra sobre la foto, o null si las fuentes no dan una segura. */
  anio: Bilingue | null;
  nombre: Bilingue;
  relato: Bilingue;
  /** Grabación propia en el bucket de voces. Sin ella, el capítulo es un relato de una ruta y usa la suya. */
  voz?: Bilingue;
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

export interface CapituloHistoria extends Omit<CapituloEscrito, 'anio' | 'nombre' | 'relato' | 'voz' | 'foto'> {
  anio: string | null;
  nombre: string;
  relato: string;
  voz: string | null;
  foto: Omit<CapituloEscrito['foto'], 'pie'> & { pie: string };
}

export const capitulosEn = (capitulos: readonly CapituloEscrito[], idioma: Idioma): CapituloHistoria[] =>
  capitulos.map(({ anio, nombre, relato, voz, foto, ...resto }) => ({
    ...resto, anio: anio?.[idioma] ?? null, nombre: nombre[idioma], relato: relato[idioma], voz: voz?.[idioma] ?? null, foto: { ...foto, pie: foto.pie[idioma] },
  }));

/** Dirección pública de una grabación, o null si Supabase no está configurado (lee el teléfono). */
export const urlDeVoz = (archivo: string, supabase: { url: string } | null) =>
  (supabase ? `${supabase.url}/storage/v1/object/public/audios-rutas/${archivo}` : null);

// A paso de lectura en voz alta, las grabaciones van a unos 15 caracteres por segundo.
const CARACTERES_POR_MINUTO = 900;
export const minutosDeEscucha = (capitulos: readonly { relato: string }[]) =>
  Math.max(1, Math.round(capitulos.reduce((total, { relato }) => total + relato.length, 0) / CARACTERES_POR_MINUTO));
