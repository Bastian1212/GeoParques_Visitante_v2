import { test } from 'node:test';
import assert from 'node:assert/strict';
import { registrarRecargaPorVersion, VENTANA_SIN_RECARGA_MS } from './recargaPorVersion.ts';

function almacenEnMemoria() {
  const datos = new Map<string, string>();
  return { getItem: (clave: string) => datos.get(clave) ?? null, setItem: (clave: string, valor: string) => { datos.set(clave, valor); } };
}

test('recarga una vez cuando una pantalla no carga por cambio de versión', () => {
  const almacen = almacenEnMemoria();
  assert.equal(registrarRecargaPorVersion(almacen, 1_000_000), true);
});

test('no vuelve a recargar si falla otra vez enseguida (evita el bucle)', () => {
  const almacen = almacenEnMemoria();
  registrarRecargaPorVersion(almacen, 1_000_000);
  assert.equal(registrarRecargaPorVersion(almacen, 1_000_000 + VENTANA_SIN_RECARGA_MS - 1), false);
});

test('un deploy posterior en la misma sesión vuelve a permitir la recarga', () => {
  const almacen = almacenEnMemoria();
  registrarRecargaPorVersion(almacen, 1_000_000);
  assert.equal(registrarRecargaPorVersion(almacen, 1_000_000 + VENTANA_SIN_RECARGA_MS), true);
});
