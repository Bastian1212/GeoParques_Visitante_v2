// Convierte los relatos y la historia en MP3 con ElevenLabs. Por defecto SOLO SIMULA: cuenta
// caracteres, estima créditos y lista lo que falta, sin conectarse a nada.
//
//   node dev/narracion/generar-voces.ts                                   # simulación
//   node dev/narracion/generar-voces.ts --listar-voces
//   node dev/narracion/generar-voces.ts --solo=<_id> --idioma=es --ejecutar   # probar UNA voz
//   node dev/narracion/generar-voces.ts --tope=100000 --ejecutar              # todo
//
// Lo ya generado no se vuelve a pagar: cada MP3 se guarda apenas llega y se reutiliza mientras no
// cambien su texto, la voz ni el modelo. Si se corta, se repite el mismo comando y sigue.
//
// La clave se lee de otro proyecto (o de --credenciales=<ruta>) y nunca se imprime. De ese archivo
// solo se toman ELEVENLABS_API_KEY, ELEVENLABS_VOICE_ID y ELEVENLABS_MODEL_ID.
import { existsSync, readFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join, resolve } from 'node:path';
import { parseArgs, parseEnv } from 'node:util';
import {
  IDIOMAS, RAIZ, archivoDe, claveDe, componerSenderos, escribirAtomico, guardarRegistro, leerRegistro, piezasDe, piezasDelJardin, segundosDeMp3, servidor, sha256,
  type Pieza, type Receta,
} from './comun.ts';

const { values } = parseArgs({
  options: {
    ejecutar: { type: 'boolean', default: false },
    'listar-voces': { type: 'boolean', default: false },
    solo: { type: 'string' },
    idioma: { type: 'string' },
    tope: { type: 'string', default: '5000' },
    credenciales: { type: 'string', default: join(homedir(), 'Downloads/reel-3d/.env') },
    senderos: { type: 'string', default: join(RAIZ, 'dev/mock-api/fixtures/senderos.local.json') },
    relatos: { type: 'string', default: join(import.meta.dirname, 'relatos.json') },
    historia: { type: 'string', default: join(import.meta.dirname, 'historia.json') },
    jardin: { type: 'string', default: join(import.meta.dirname, 'jardin.json') },
    salida: { type: 'string', default: join(import.meta.dirname, 'salida') },
  },
});

// La misma voz del proyecto reel-3d, con los ajustes guardados en la voz (no se envían otros).
const VOZ = 'eEyWolF7iBpMA65GbtAm';
const MODELO = 'eleven_v4';
// 64 kbps alcanza para una voz y pesa la mitad que el formato por defecto (128): se baja con datos móviles.
const FORMATO = 'mp3_44100_64';
// Créditos por carácter (elevenlabs.io/pricing/api): los modelos rápidos cuestan la mitad.
const creditos = (caracteres: number, modelo: string) => Math.ceil(caracteres * (/turbo|flash|conversational/.test(modelo) ? 0.5 : 1));
// El límite más bajo entre los modelos con esta calidad (v3); los relatos no pasan de ~1.500.
const MAXIMO_POR_TEXTO = 5000;
const INTENTOS = 4;
const REINTENTABLES = new Set([429, 500, 502, 503, 504]);

const numero = (n: number) => n.toLocaleString('es-CL');
const esperar = (ms: number) => new Promise((listo) => setTimeout(listo, ms));

function leerCredenciales(): { clave: string; voz: string; modelo: string } {
  const ruta = resolve(values.credenciales);
  if (!existsSync(ruta)) {
    if (values.ejecutar || values['listar-voces']) throw new Error(`No existe el archivo de credenciales ${ruta}. Indica otro con --credenciales=<ruta> (ver elevenlabs.env.example).`);
    console.log(`Aviso: no existe ${ruta}; se simula con la voz por defecto.`);
    return { clave: '', voz: VOZ, modelo: MODELO };
  }
  const { ELEVENLABS_API_KEY: clave = '', ELEVENLABS_VOICE_ID: voz, ELEVENLABS_MODEL_ID: modelo } = parseEnv(readFileSync(ruta, 'utf8'));
  if (!clave && (values.ejecutar || values['listar-voces'])) throw new Error(`Falta ELEVENLABS_API_KEY en ${ruta}.`);
  const receta = { clave, voz: voz || VOZ, modelo: modelo || MODELO };
  if (!/^[A-Za-z0-9]{10,40}$/.test(receta.voz)) throw new Error(`ELEVENLABS_VOICE_ID no es válido en ${ruta}.`);
  if (!/^[a-z0-9_]{3,60}$/.test(receta.modelo)) throw new Error(`ELEVENLABS_MODEL_ID no es válido en ${ruta}.`);
  return receta;
}

const tope = Number(values.tope);
if (!Number.isInteger(tope) || tope <= 0) throw new Error('--tope debe ser una cantidad de caracteres.');
if (values.idioma !== undefined && !IDIOMAS.some((idioma) => idioma === values.idioma)) throw new Error('--idioma debe ser es o en.');
const API = servidor(process.env.ELEVENLABS_URL ?? 'https://api.elevenlabs.io', /^https:\/\/api\.elevenlabs\.io$/, 'ELEVENLABS_URL');
const { clave, voz, modelo } = leerCredenciales();
const receta: Receta = { voz, modelo, formato: FORMATO };
const salida = resolve(values.salida);

/** Pide a la API; reintenta solo saturación (429) y fallas del servidor (5xx), con espera creciente. */
async function pedir(ruta: string, opciones: RequestInit = {}): Promise<Response> {
  for (let intento = 1; ; intento += 1) {
    const respuesta = await fetch(`${API}${ruta}`, { ...opciones, headers: { ...opciones.headers, 'xi-api-key': clave }, redirect: 'error', signal: AbortSignal.timeout(180_000) });
    if (respuesta.ok) return respuesta;
    const cuerpo = await respuesta.json().catch(() => null) as { detail?: { code?: string; status?: string; message?: string } } | null;
    const detalle = cuerpo?.detail;
    const motivo = `HTTP ${respuesta.status} ${detalle?.code ?? detalle?.status ?? ''} ${detalle?.message ?? ''}`.trim().replaceAll(clave, '•••').slice(0, 300);
    if (!REINTENTABLES.has(respuesta.status) || intento === INTENTOS) throw new Error(`ElevenLabs respondió ${motivo}`);
    const pausa = Math.min(Number(respuesta.headers.get('retry-after')) || 2 ** intento, 60) * (API.startsWith('http://127.') ? 10 : 1000);
    console.log(`    ${motivo}; reintento ${intento} de ${INTENTOS - 1}…`);
    await esperar(pausa);
  }
}

async function listarVoces(): Promise<void> {
  interface Voz { voice_id: string; name?: string; category?: string; labels?: Record<string, string> }
  let pagina = '';
  do {
    const datos = await (await pedir(`/v2/voices?page_size=100${pagina && `&next_page_token=${encodeURIComponent(pagina)}`}`)).json() as { voices: Voz[]; has_more: boolean; next_page_token?: string | null };
    for (const v of datos.voices) console.log(`${v.voice_id === voz ? '→' : ' '} ${v.voice_id}  ${(v.name ?? '').padEnd(32)} ${v.category ?? ''}  ${Object.values(v.labels ?? {}).join(', ')}`);
    pagina = datos.has_more ? datos.next_page_token ?? '' : '';
  } while (pagina);
}

async function generar(pieza: Pieza): Promise<{ datos: Uint8Array; costo: number }> {
  const respuesta = await pedir(`/v1/text-to-speech/${voz}?output_format=${FORMATO}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'audio/mpeg' },
    // language_code fija el idioma de la voz y de la lectura de números; multilingual_v2 no lo admite.
    body: JSON.stringify({ text: pieza.texto, model_id: modelo, ...(modelo === 'eleven_multilingual_v2' ? {} : { language_code: pieza.idioma }) }),
  });
  const costo = Number(respuesta.headers.get('character-cost')) || creditos(pieza.texto.length, modelo);
  return { datos: new Uint8Array(await respuesta.arrayBuffer()), costo };
}

async function principal(): Promise<void> {
  const todas = [
    ...piezasDe(componerSenderos({ senderos: resolve(values.senderos), relatos: resolve(values.relatos), historia: resolve(values.historia) })),
    ...piezasDelJardin(resolve(values.jardin)),
  ];
  const piezas = todas.filter((p) => (!values.solo || p._id === values.solo) && (!values.idioma || p.idioma === values.idioma));
  if (piezas.length === 0) throw new Error(`Ningún texto tiene el id ${values.solo}.`);
  const largas = piezas.filter((p) => p.texto.length > MAXIMO_POR_TEXTO);
  if (largas.length) throw new Error(`Textos de más de ${numero(MAXIMO_POR_TEXTO)} caracteres: ${largas.map(claveDe).join(', ')}.`);

  // Un archivo completo en disco ya está pagado, aunque la corrida se haya cortado antes de anotarlo.
  const registro = leerRegistro(salida);
  const anotar = (pieza: Pieza, archivo: string, datos: Uint8Array, segundos: number) => {
    registro.audios[archivo] = { ...receta, bytes: datos.length, sha256: sha256(datos), segundos: Math.round(segundos), caracteres: pieza.texto.length };
    registro.vigentes[claveDe(pieza)] = archivo;
  };
  const faltan: { pieza: Pieza; archivo: string }[] = [];
  for (const pieza of piezas) {
    const archivo = archivoDe(pieza, receta);
    const ruta = join(salida, archivo);
    const datos = existsSync(ruta) ? new Uint8Array(readFileSync(ruta)) : null;
    const segundos = datos && segundosDeMp3(datos);
    const anotado = registro.audios[archivo];
    if (datos && segundos && (!anotado || anotado.sha256 === sha256(datos))) anotar(pieza, archivo, datos, segundos);
    else faltan.push({ pieza, archivo });
  }

  const caracteres = faltan.reduce((total, { pieza }) => total + pieza.texto.length, 0);
  console.log(`${values.ejecutar ? 'GENERANDO' : 'SIMULACIÓN (no se conecta ni gasta)'} · voz ${voz} · modelo ${modelo} · ${FORMATO}`);
  console.log(`${piezas.length} audios: ${piezas.length - faltan.length} listos, ${faltan.length} por generar (${numero(caracteres)} caracteres ≈ ${numero(creditos(caracteres, modelo))} créditos). Tope de esta corrida: ${numero(tope)} caracteres.`);
  if (!values.ejecutar) {
    for (const { pieza } of faltan) console.log(`  · ${claveDe(pieza)}  ${String(pieza.texto.length).padStart(5)}  ${pieza.nombre}`);
    if (caracteres > tope) console.log(`Para generarlo todo de una vez: --tope=${Math.ceil(caracteres / 1000) * 1000} --ejecutar`);
    return;
  }

  guardarRegistro(salida, registro);
  let usados = 0;
  let gastados = 0;
  let hechos = 0;
  for (const { pieza, archivo } of faltan) {
    if (usados + pieza.texto.length > tope) break;
    usados += pieza.texto.length;
    const { datos, costo } = await generar(pieza);
    gastados += costo;
    const segundos = segundosDeMp3(datos);
    // Nadie lee más de 40 caracteres por segundo: un audio así de corto llegó incompleto.
    if (!segundos || segundos < pieza.texto.length / 40) {
      const apartado = join(salida, 'rechazados', archivo.replace('/', '-'));
      escribirAtomico(apartado, datos);
      throw new Error(`${claveDe(pieza)}: lo recibido no parece un MP3 completo (${datos.length} bytes). Quedó en ${apartado} para revisarlo.`);
    }
    escribirAtomico(join(salida, archivo), datos);
    anotar(pieza, archivo, datos, segundos);
    guardarRegistro(salida, registro);
    hechos += 1;
    console.log(`  ✓ ${archivo}  ${Math.round(segundos)} s  ${Math.round(datos.length / 1024)} KB  ${costo} créditos  ${pieza.nombre}`);
  }
  console.log(`${hechos} audios nuevos, ${numero(gastados)} créditos. Quedan ${faltan.length - hechos} por generar${hechos < faltan.length ? ': se llegó al tope, repite el comando o súbelo con --tope' : ''}.`);
}

try {
  await (values['listar-voces'] ? listarVoces() : principal());
} catch (error) {
  const { message, cause } = error as Error;
  console.error(`✗ ${message}${cause instanceof Error ? ` (${cause.message})` : ''}`);
  if (values.ejecutar) console.error('Lo generado hasta aquí quedó guardado: al repetir el comando no se vuelve a pagar.');
  process.exitCode = 1;
}
