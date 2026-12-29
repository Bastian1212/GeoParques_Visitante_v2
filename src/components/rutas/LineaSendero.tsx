import { Polyline } from 'react-leaflet';
import type { Position } from '../../types.ts';

export const VERDE_SENDERO = '#245C42';

/** Un sendero sobre un mapa: línea verde con puntos blancos que avanzan en el sentido de la caminata. */
export default function LineaSendero({ trazado }: { trazado: Position[] }) {
  return (
    <>
      <Polyline positions={trazado} interactive={false} pathOptions={{ color: VERDE_SENDERO, weight: 7, lineCap: 'round', lineJoin: 'round' }} />
      <Polyline positions={trazado} className="mov-puntos" interactive={false} pathOptions={{ color: '#fff', weight: 3, dashArray: '1 21', lineCap: 'round' }} />
    </>
  );
}
