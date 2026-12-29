import geoparquesApp from '../../assets/geoparques-app.jpg';
import jardinUach from '../../assets/articulo-jardin.webp';

export interface ImagenArticulo { src: string; credito?: string }

const PROPIAS: Partial<Record<string, ImagenArticulo>> = {
  // La licencia de esta foto obliga a nombrar a quien la tomó: el crédito se muestra en el artículo.
  A: { src: jardinUach, credito: 'Nicolás Navarrete Carrasco, CC BY 3.0 (Wikimedia Commons)' },
  B: { src: geoparquesApp },
};

/**
 * Foto de un artículo de Inicio. En el administrador los dos llevan la misma (`jardin2.jpg`): mientras
 * sea así, cada uno usa la suya, guardada en la app. Si ahí les ponen otra foto, se usa esa.
 */
export function imagenArticulo(tipo: string | undefined, url: string | undefined): ImagenArticulo | null {
  const valida = typeof url === 'string' && /^https?:\/\//i.test(url) ? { src: url } : null;
  const propia = tipo ? PROPIAS[tipo] : undefined;
  return propia && (!valida || valida.src.endsWith('/jardin2.jpg')) ? propia : valida;
}
