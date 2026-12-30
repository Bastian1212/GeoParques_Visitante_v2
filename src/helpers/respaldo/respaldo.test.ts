import test from 'node:test';
import assert from 'node:assert/strict';
import axios, { AxiosError, type AxiosAdapter, type AxiosResponse, type InternalAxiosRequestConfig } from 'axios';
import { adaptadorConRespaldo } from './adaptador.ts';
import { consultaEspejo, crearEspejo, type LeerEspejo } from './espejo.ts';

const ID = 'a'.repeat(24);
const OTRO = 'b'.repeat(24);
const responder = (config: InternalAxiosRequestConfig, data: unknown, status = 200) => ({ data, status, statusText: '', headers: {}, config }) as AxiosResponse;
const rechazo = (config: InternalAxiosRequestConfig, status?: number) => new AxiosError('falla', 'ERR', config, null, status ? responder(config, '', status) : undefined);
const colgado: AxiosAdapter = (config) => new Promise((_, rechazar) => {
  (config.signal as AbortSignal).addEventListener('abort', () => rechazar(rechazo(config)));
});
const deG02: AxiosAdapter = async (config) => responder(config, '{"status":true,"data":["g02"]}');

function montar(g02: AxiosAdapter, espejo: LeerEspejo = async () => ['espejo']) {
  const estado = { g02, ahora: 0, pedidosG02: 0, pedidosEspejo: 0 };
  const cliente = axios.create({
    adapter: adaptadorConRespaldo({
      original: (config) => { estado.pedidosG02 += 1; return estado.g02(config); },
      espejo: (consulta) => { estado.pedidosEspejo += 1; return espejo(consulta); },
      espera: 20, pausa: 1000, ahora: () => estado.ahora,
    }),
  });
  return { cliente, estado };
}

test('con G02 sano no se toca el espejo', async () => {
  const { cliente, estado } = montar(deG02);
  assert.deepEqual((await cliente.get('/fichas')).data, { status: true, data: ['g02'] });
  assert.equal(estado.pedidosEspejo, 0);
});

test('pasa al espejo si G02 no conecta, da error, pierde su base (400) o contesta otra cosa', async () => {
  const fallas: AxiosAdapter[] = [
    (config) => Promise.reject(rechazo(config)),
    (config) => Promise.reject(rechazo(config, 502)),
    (config) => Promise.reject(rechazo(config, 400)),
    async (config) => responder(config, '<!doctype html>'),
    async (config) => responder(config, '{"status":false,"msg":"x"}'),
  ];
  for (const falla of fallas) {
    const { cliente } = montar(falla);
    assert.deepEqual((await cliente.get('/fichas')).data, { status: true, data: ['espejo'] });
  }
});

test('si G02 no contesta, usa el espejo, suelta la conexión y no vuelve a esperar hasta que pasa la pausa', async () => {
  let cortada = false;
  const { cliente, estado } = montar((config) => {
    (config.signal as AbortSignal).addEventListener('abort', () => { cortada = true; });
    return colgado(config);
  });
  assert.deepEqual((await cliente.get('/fichas')).data.data, ['espejo']);
  assert.equal(cortada, true);
  await cliente.get('/totems');
  assert.equal(estado.pedidosG02, 1, 'durante la pausa va directo al espejo');
  estado.ahora = 1001;
  estado.g02 = deG02;
  assert.deepEqual((await cliente.get('/fichas')).data.data, ['g02'], 'al recuperarse vuelve a G02');
});

test('un G02 lento sigue sirviendo si el espejo falla', async () => {
  const lento: AxiosAdapter = (config) => new Promise((resolver) => { setTimeout(() => resolver(responder(config, '{"data":["lento"]}')), 60); });
  const { cliente } = montar(lento, async () => { throw new Error('sin tabla'); });
  assert.deepEqual((await cliente.get('/fichas')).data.data, ['lento']);
});

test('durante la pausa, si el espejo falla se vuelve a intentar con G02', async () => {
  const { cliente, estado } = montar((config) => Promise.reject(rechazo(config, 503)), async () => { throw new Error('sin tabla'); });
  await assert.rejects(cliente.get('/fichas'), (error: AxiosError) => error.response?.status === 503, 'si fallan los dos, el error es el de G02');
  estado.g02 = deG02;
  assert.deepEqual((await cliente.get('/fichas')).data.data, ['g02']);
});

test('cancelar no consulta el espejo ni marca una caída', async () => {
  const { cliente, estado } = montar(colgado);
  const control = new AbortController();
  const pedido = cliente.get('/fichas', { signal: control.signal });
  setTimeout(() => control.abort(), 5);
  await assert.rejects(pedido, (error) => axios.isCancel(error));
  await new Promise((seguir) => { setTimeout(seguir, 40); });
  assert.equal(estado.pedidosEspejo, 0);
  estado.g02 = deG02;
  assert.deepEqual((await cliente.get('/fichas')).data.data, ['g02']);
});

test('los envíos y las rutas sin copia pasan directo', async () => {
  const { cliente, estado } = montar((config) => Promise.reject(rechazo(config, 500)));
  await assert.rejects(cliente.post('/fichas', {}));
  await assert.rejects(cliente.get('/otra-cosa'));
  assert.equal(estado.pedidosEspejo, 0);
});

test('cada dirección de G02 sabe qué fila la contesta', () => {
  const arboles = [{ _id: ID, treeCard: OTRO }, { _id: OTRO, treeCard: ID }, null];
  assert.equal(consultaEspejo('/viewpointcard')?.recurso, 'viewpointcard');
  const filtro = consultaEspejo(`/arboles-filter-ficha/${ID.toUpperCase()}`);
  assert.equal(filtro?.recurso, 'arboles');
  assert.deepEqual(filtro?.elegir(arboles), [arboles[1]]);
  assert.equal(consultaEspejo(`/senderos/${ID}`)?.elegir(arboles), arboles[0]);
  for (const ajena of [undefined, '', '/usuarios', '/fichas/1', '/fichas?x=1', `/totems/${ID}`]) assert.equal(consultaEspejo(ajena), null);
});

test('el espejo se descarga una vez, se renueva a los minutos y no recuerda fallas', async () => {
  let estado = 500;
  let hora = 0;
  const pedidos: [string, RequestInit][] = [];
  const pedir = (async (url: string, opciones: RequestInit) => {
    pedidos.push([url, opciones]);
    return new Response(JSON.stringify([{ datos: [{ _id: ID }] }]), { status: estado });
  }) as unknown as typeof fetch;
  const leer = crearEspejo({ url: 'https://x.supabase.co', clave: 'sb_publishable_1' }, pedir, () => hora);
  const fichas = consultaEspejo('/fichas')!;
  await assert.rejects(leer(fichas), /500/);
  estado = 200;
  assert.deepEqual(await leer(fichas), [{ _id: ID }]);
  assert.deepEqual(await leer(consultaEspejo(`/fichas/${ID}`)!), { _id: ID });
  await assert.rejects(leer(consultaEspejo(`/fichas/${OTRO}`)!), /no tiene/);
  assert.equal(pedidos.length, 2);
  hora = 11 * 60 * 1000;
  await leer(fichas);
  assert.equal(pedidos.length, 3);
  assert.equal(pedidos[0][0], 'https://x.supabase.co/rest/v1/espejo_g02?select=datos&recurso=eq.fichas');
  assert.deepEqual(pedidos[0][1].headers, { apikey: 'sb_publishable_1' });
});

test('una fila ausente o mal formada es una falla, no una lista vacía', async () => {
  for (const cuerpo of ['[]', '[{"datos":{}}]', '{}']) {
    const leer = crearEspejo({ url: 'https://x.supabase.co', clave: 'k' }, (async () => new Response(cuerpo)) as unknown as typeof fetch);
    await assert.rejects(leer(consultaEspejo('/totems')!), /no tiene/);
  }
});
