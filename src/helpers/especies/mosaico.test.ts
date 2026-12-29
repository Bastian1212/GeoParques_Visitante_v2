import test from 'node:test';
import assert from 'node:assert/strict';
import { mosaico, type ColumnasMosaico } from './mosaico.ts';

/** Ubica las tarjetas como `grid-auto-flow: dense` y devuelve las filas resultantes. */
function ubicar(total: number, columnas: ColumnasMosaico): boolean[][] {
  const filas: boolean[][] = [];
  const libre = (f: number, c: number) => c < columnas && !filas[f]?.[c];
  for (const [ancho, alto] of mosaico(total, columnas)) {
    for (let k = 0; ; k++) {
      const f = Math.floor(k / columnas), c = k % columnas;
      const celdas = Array.from({ length: ancho * alto }, (_, i) => [f + Math.floor(i / ancho), c + (i % ancho)]);
      if (!celdas.every(([y, x]) => libre(y, x))) continue;
      for (const [y, x] of celdas) (filas[y] ??= Array(columnas).fill(false))[x] = true;
      break;
    }
  }
  return filas;
}

test('el mosaico tiene una tarjeta por especie y no deja huecos con ninguna cantidad', () => {
  for (const columnas of [2, 3, 4] as const) {
    for (let total = 0; total <= 130; total++) {
      assert.equal(mosaico(total, columnas).length, total);
      assert.ok(ubicar(total, columnas).flat().every(Boolean), `hueco con ${total} especies en ${columnas} columnas`);
    }
  }
});
