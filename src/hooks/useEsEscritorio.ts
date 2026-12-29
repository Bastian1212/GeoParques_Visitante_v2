import useConsulta from './useConsulta.ts';

// Mismo corte que el prefijo `lg:` de Tailwind: el diseño de computador empieza en 1024 px.
const CONSULTA = '(min-width: 1024px)';

/**
 * true en pantallas de computador (desde 1024 px). Solo para lo que el CSS no puede decidir,
 * como si una hoja bloquea o no lo que hay detrás; la apariencia se resuelve con clases `lg:`.
 */
export default function useEsEscritorio(): boolean {
  return useConsulta(CONSULTA);
}
