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
export interface Trail { _id: string; name: string; description?: string; difficulty?: string; distance?: { value: number; unit: string }; duration?: { value: number; unit: string } }
export type HitoType = 'TreeCard' | 'InfoCard' | 'TotemCard' | 'ViewpointCard';
export type HitoCard = TreeCard | InformationalCard | TotemCard | ViewpointCard;
export interface GardenEvent { _id: string; nombreEvento: string; descripcion?: string; personaCreadorEvento?: string; fechaHoraEvento: { fechaInicio: string } }
export interface Article { _id: string; titulo: string; contenido: string; textoSuperior?: string; botonLeerMas?: string; autorTarjeta?: string; urlImagen?: string }
export interface ApiResponse<T> { data: T; status: boolean }
