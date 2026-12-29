export interface Position { lat: number; lng: number }
export interface GPSPosition extends Position { precision: number; tiempo: number }
export interface Geometry { type: string; coordinates: number[] }
export interface Tree { _id: string; treeCard: string; geometry: Geometry }
export interface TreeCard {
  _id: string;
  binomialName?: string;
  commonName?: string[];
  images?: string[];
  isNative?: boolean;
  taxonomy?: Partial<Record<'kingdom' | 'division' | 'class' | 'order' | 'family' | 'genus' | 'species', string>>;
  conservationStatus?: { acronym?: string; description?: string };
  origin?: string[];
  sector?: string[];
  classification?: string[];
  annexes?: string[];
  isEndemic?: boolean;
  lifeForm?: string;
  description?: Partial<Record<'es' | 'en', string>>;
}
export interface InformationalCard { _id: string; name: string; description?: string; images?: string[]; geometry?: Geometry }
export interface TotemCard extends InformationalCard { _idTrials?: string }
export type ViewpointCard = InformationalCard;
export type TextoBilingue = Partial<Record<'es' | 'en', string>>;
/** Parada de una ruta narrada: `story` es el relato que se lee o se escucha al llegar. */
export interface TrailStop { _id: string; order: number; name: TextoBilingue; story: TextoBilingue; geometry: Geometry; images?: string[]; audio?: TextoBilingue }
/** Cápsula de historia que suena caminando entre la parada de orden `afterStop` y la siguiente. `audio`: URL del MP3 por idioma. */
export interface TrailInterlude { _id: string; afterStop: number; name: TextoBilingue; story: TextoBilingue; audio?: TextoBilingue }
/**
 * Sendero. Los campos de siempre (name, description…) están en español. Una ruta narrada agrega
 * `path` (LineString GeoJSON, [lng, lat]), `stops` y, si hay, la traducción al inglés.
 */
export interface Trail {
  _id: string;
  name: string;
  description?: string;
  difficulty?: string;
  distance?: { value: number; unit: string };
  duration?: { value: number; unit: string };
  translations?: { en?: { name?: string; description?: string } };
  path?: { type: 'LineString'; coordinates: number[][] };
  stops?: TrailStop[];
  interludes?: TrailInterlude[] | null;
}
export type HitoType = 'TreeCard' | 'InfoCard' | 'TotemCard' | 'ViewpointCard';
export type HitoCard = TreeCard | InformationalCard | TotemCard | ViewpointCard;
export interface GardenEvent { _id: string; nombreEvento: string; descripcion?: string; personaCreadorEvento?: string; fechaHoraEvento: { fechaInicio: string } }
export interface Article { _id: string; titulo: string; contenido: string; textoSuperior?: string; botonLeerMas?: string; autorTarjeta?: string; urlImagen?: string; tipoTarjeta?: string }
export interface ApiResponse<T> { data: T; status: boolean }
