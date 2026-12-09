/** Datos breves de una ruta (largo, tiempo, paradas…) separados solo por espacio. */
export default function DatosRuta({ datos, className = '' }: { datos: string[]; className?: string }) {
  return (
    <ul className={`flex flex-wrap gap-x-3 ${className}`}>
      {datos.map((dato) => <li key={dato}>{dato}</li>)}
    </ul>
  );
}
