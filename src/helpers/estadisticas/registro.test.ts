import assert from 'node:assert/strict';
import test from 'node:test';
import { crearRegistro } from './registro.ts';

const SENDERO = '64e96567c1bc6327bf02609b';

function preparar(respuestas: (number | 'sin señal')[] = []) {
  const datos = new Map<string, string>();
  const enviados: { evento: string; sendero_id: string | null; visitante: string }[] = [];
  const pedidos: { url: string; opciones: RequestInit }[] = [];
  const reloj = { dia: '2026-12-29' };
  let codigos = 0;
  const entorno = {
    fuente: { url: 'https://proyecto.supabase.co', clave: 'sb_publishable_prueba' },
    almacen: { getItem: (clave: string) => datos.get(clave) ?? null, setItem: (clave: string, valor: string) => { datos.set(clave, valor); } },
    pedir: (async (url: string, opciones: RequestInit) => {
      const respuesta = respuestas.shift() ?? 201;
      if (respuesta === 'sin señal') throw new TypeError('fetch');
      pedidos.push({ url, opciones });
      if (respuesta < 400) enviados.push(JSON.parse(String(opciones.body)));
      return { status: respuesta };
    }) as unknown as typeof fetch,
    hoy: () => reloj.dia,
    codigo: () => `codigo-${++codigos}`,
  };
  return { entorno, enviados, pedidos, reloj };
}

test('cada paso cuenta una sola vez por día, también al recargar la app', async () => {
  const { entorno, enviados } = preparar();
  const registro = crearRegistro(entorno);
  await registro.ingreso();
  await registro.sendero('ver', SENDERO);
  await registro.sendero('ver', SENDERO);
  await crearRegistro(entorno).ingreso();
  assert.deepEqual(enviados, [
    { evento: 'ingreso', sendero_id: null, visitante: 'codigo-1' },
    { evento: 'ver', sendero_id: SENDERO, visitante: 'codigo-1' },
  ]);
});

test('al otro día el código es nuevo y vuelve a contar el ingreso', async () => {
  const { entorno, enviados, reloj } = preparar();
  const registro = crearRegistro(entorno);
  await registro.ingreso();
  reloj.dia = '2026-12-30';
  await registro.sendero('comenzar', SENDERO);
  assert.deepEqual(enviados.map(({ evento, visitante }) => `${evento} ${visitante}`), ['ingreso codigo-1', 'ingreso codigo-2', 'comenzar codigo-2']);
});

test('sin señal o con el servidor caído, lo pendiente se envía después', async () => {
  const { entorno, enviados } = preparar(['sin señal', 503]);
  await crearRegistro(entorno).ingreso();
  await crearRegistro(entorno).sendero('ver', SENDERO);
  assert.equal(enviados.length, 0);
  await crearRegistro(entorno).enviar();
  assert.deepEqual(enviados.map(({ evento }) => evento), ['ingreso', 'ver']);
});

test('un registro repetido o rechazado no traba a los demás', async () => {
  const { entorno, enviados } = preparar([409, 400]);
  const registro = crearRegistro(entorno);
  await registro.ingreso();
  await registro.sendero('ver', SENDERO);
  await registro.sendero('terminar', SENDERO);
  assert.deepEqual(enviados.map(({ evento }) => evento), ['terminar']);
});

test('solo viajan el paso, el sendero y el código al azar, con la clave pública', async () => {
  const { entorno, pedidos } = preparar();
  await crearRegistro(entorno).ingreso();
  const [{ url, opciones }] = pedidos;
  assert.equal(url, 'https://proyecto.supabase.co/rest/v1/estadisticas');
  assert.deepEqual(Object.keys(JSON.parse(String(opciones.body))).sort(), ['evento', 'sendero_id', 'visitante']);
  assert.equal(opciones.credentials, 'omit');
});

test('funciona aunque el navegador no deje guardar', async () => {
  const { entorno, enviados } = preparar();
  const registro = crearRegistro({ ...entorno, almacen: { getItem: () => { throw new Error('bloqueado'); }, setItem: () => { throw new Error('bloqueado'); } } });
  await registro.ingreso();
  await registro.sendero('ver', SENDERO);
  assert.equal(enviados.length, 2);
});
