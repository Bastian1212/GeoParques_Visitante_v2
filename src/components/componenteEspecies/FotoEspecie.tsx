import { useState } from 'react';
import { Leaf } from '../ui/iconos.ts';

interface Props {
  /** URL de la foto. Sin URL se muestra el respaldo directamente. */
  src?: string;
  /** Texto alternativo de la foto (p. ej. «Foto de Roble»). */
  alt: string;
  /** Tamaño y forma: se aplica tanto a la foto como al respaldo. */
  className?: string;
  /** Texto visible bajo la hoja del respaldo; sin él, el respaldo es solo decorativo. */
  textoRespaldo?: string;
  cargaDiferida?: boolean;
  tamanoIcono?: number;
}

/**
 * Foto de una especie con respaldo: si no hay URL o la imagen ya no existe en su sitio de origen
 * (falla al cargar), muestra un fondo musgo con una hoja en vez del texto alternativo suelto
 * del navegador. Recuerda qué URL falló, así una URL nueva vuelve a intentarse sin efectos.
 */
export default function FotoEspecie({ src, alt, className = '', textoRespaldo, cargaDiferida = true, tamanoIcono = 28 }: Props) {
  const [urlFallida, setUrlFallida] = useState<string | null>(null);

  if (!src || urlFallida === src) {
    return (
      <span
        role={textoRespaldo ? undefined : 'img'}
        aria-label={textoRespaldo ? undefined : alt}
        className={`flex flex-col items-center justify-center gap-2 bg-musgo p-4 text-center text-sm text-tinta-suave ${className}`}
      >
        <Leaf aria-hidden="true" size={tamanoIcono} strokeWidth={1.6} className="text-bosque-700/50" />
        {textoRespaldo && <span>{textoRespaldo}</span>}
      </span>
    );
  }

  return (
    <img
      src={src} alt={alt} loading={cargaDiferida ? 'lazy' : undefined}
      onError={() => setUrlFallida(src)}
      className={`object-cover ${className}`}
    />
  );
}
