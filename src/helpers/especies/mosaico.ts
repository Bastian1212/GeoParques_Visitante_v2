/** Columnas y filas que ocupa una tarjeta. */
export type Tamano = readonly [columnas: number, filas: number];
export type ColumnasMosaico = 2 | 3 | 4;

const CHICA: Tamano = [1, 1];
const ANCHA: Tamano = [2, 1];
const GRANDE: Tamano = [2, 2];

// Cada bloque llena filas completas, así el mosaico nunca deja huecos entre uno y otro.
const BLOQUES: Record<ColumnasMosaico, readonly (readonly Tamano[])[]> = {
  2: [[ANCHA, CHICA, CHICA, CHICA, CHICA]],
  3: [[GRANDE, CHICA, CHICA], [CHICA, CHICA, CHICA], [CHICA, GRANDE, CHICA], [CHICA, CHICA, CHICA]],
  4: [[GRANDE, CHICA, CHICA, CHICA, CHICA], [CHICA, CHICA, ANCHA], [CHICA, CHICA, GRANDE, CHICA, CHICA], [ANCHA, CHICA, CHICA]],
};

/** Última parte, cuando ya no alcanza para otro bloque: también llena la fila. */
function cierre(faltan: number, columnas: ColumnasMosaico): Tamano[] {
  if (faltan === 0) return [];
  const chicas = (cantidad: number) => Array.from({ length: cantidad }, () => CHICA);
  if (faltan > columnas) return [...cierre(faltan - columnas, columnas), ...chicas(columnas)];
  if (faltan === 2 && columnas === 4) return [ANCHA, ANCHA];
  return [[columnas - faltan + 1, 1], ...chicas(faltan - 1)];
}

/** Tamaño de cada tarjeta para una cantidad cualquiera, sin huecos al medio ni al final. */
export function mosaico(total: number, columnas: ColumnasMosaico): Tamano[] {
  const bloques = BLOQUES[columnas];
  const tamanos: Tamano[] = [];
  for (let i = 0; tamanos.length + bloques[i % bloques.length].length <= total; i++) tamanos.push(...bloques[i % bloques.length]);
  return [...tamanos, ...cierre(total - tamanos.length, columnas)];
}
