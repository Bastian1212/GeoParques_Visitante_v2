import { divIcon } from 'leaflet';

// Los números de las paradas los lee el lector de pantalla en la lista; en el mapa son dibujo.
export function iconoParada(numero: number, estado: 'visitada' | 'proxima' | 'pendiente') {
  const clases = {
    visitada: 'bg-bosque-700 text-white border-bosque-700',
    proxima: 'bg-white text-bosque-700 border-bosque-700 border-[3px] scale-115 shadow-flotante',
    pendiente: 'bg-white text-bosque-700 border-bosque-700',
  }[estado];
  return divIcon({
    className: '',
    iconSize: [28, 28],
    iconAnchor: [14, 14],
    html: `<span aria-hidden="true" class="grid h-7 w-7 place-items-center rounded-full border-2 text-xs font-bold ${clases}">${estado === 'visitada' ? '✓' : numero}</span>`,
  });
}
