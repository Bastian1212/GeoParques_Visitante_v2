// Única puerta de entrada a lucide-react: limita el set a los íconos del diseño (y lo que entra
// al bundle) y deja un solo lugar para cambiar de ícono si el diseño cambia.
// `Home` es un alias que lucide mantiene por compatibilidad; se exporta el nombre canónico `House`
// con el nombre que usa el diseño para no depender de un alias que podría retirarse.
export {
  House as Home,
  Map,
  Leaf,
  ScanLine,
  Search,
  X,
  ChevronRight,
  ChevronDown,
  ArrowLeft,
  ArrowUpRight,
  MapPin,
  Info,
  Flag,
  SlidersHorizontal,
  LayoutGrid,
  List,
  LocateFixed,
  Radio,
  Flashlight,
  Camera,
  MessageSquare,
  PenLine,
  ExternalLink,
  Check,
  Plus,
  Minus,
} from 'lucide-react';
