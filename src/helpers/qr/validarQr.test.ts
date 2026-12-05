import assert from 'node:assert/strict';
import test from 'node:test';
import { obtenerRutaQr, clasificarErrorCamara, esErrorLectura, errorDeEscaner, esEntradaDirectaAFicha } from './validarQr.ts';
import { protegerSesionVideo } from './sesionVideo.ts';

const ruta = '/mapa/ficha-arbol/6650a10000000000000000a1';

test('QR admite solo la ruta interna en el host actual o un host configurado exacto', () => {
  assert.equal(obtenerRutaQr(`https://jardin.test${ruta}`, 'jardin.test'), ruta);
  assert.equal(obtenerRutaQr(`http://127.0.0.1:5173${ruta}`, '127.0.0.1:5173'), ruta);
  assert.equal(obtenerRutaQr(`https://otro.test${ruta}`, 'jardin.test', ' otro.test,tercero.test '), ruta);
  assert.equal(obtenerRutaQr(`http://[::1]:5173${ruta}`, '[::1]:5173'), ruta);
  assert.equal(obtenerRutaQr(`https://OTRO.test${ruta}`, 'jardin.test', 'OTRO.TEST'), ruta);
  assert.equal(obtenerRutaQr(`https://otro.test${ruta}`, 'jardin.test', '*.test'), null);
  assert.equal(obtenerRutaQr(`https://otro.test${ruta}`, 'jardin.test', 'https://otro.test'), null);
});

test('QR rechaza redirecciones, credenciales, rutas normalizadas y ObjectIds inválidos', () => {
  for (const valor of [
    null, {}, '', ruta, `//jardin.test${ruta}`, `javascript:alert(1)`, `ftp://jardin.test${ruta}`,
    `https://evil.test${ruta}`, `https://jardin.test.evil.test${ruta}`, `https://sub.jardin.test${ruta}`,
    `https://jardin.test:444${ruta}`, `https://user@jardin.test${ruta}`, `https://jardin.test@evil.test${ruta}`,
    `https://jardin.test${ruta}?next=https://evil.test`, `https://jardin.test${ruta}?`, `https://jardin.test${ruta}#`,
    `https://jardin.test${ruta}/`, `https://jardin.test${ruta}/extra`, `https://jardin.test/otro/..${ruta}`,
    `https://jardin.test/%2e%2e${ruta}`, `https://jardin.test${ruta.toUpperCase()}`,
    `https://jardin.test${ruta.slice(0, -1)}`, ` https://jardin.test${ruta}`, `https://jardin.test${ruta}\n`,
    `https://jardin.test\\evil${ruta}`, `https://jardin.test/mapa/ficha-arbol/%36650a10000000000000000a1`,
  ]) assert.equal(obtenerRutaQr(valor, 'jardin.test'), null, String(valor));
});

test('errores de cámara diferencian permiso, dispositivo y fallas de lectura normales', () => {
  assert.equal(clasificarErrorCamara({ name: 'NotAllowedError' }), 'sin-permiso');
  assert.equal(clasificarErrorCamara({ name: 'SecurityError' }), 'sin-permiso');
  assert.equal(clasificarErrorCamara({ name: 'NotFoundError' }), 'no-disponible');
  assert.equal(clasificarErrorCamara({ name: 'NotReadableError' }), 'error');
  assert.equal(clasificarErrorCamara(null), 'error');
  assert.equal(esErrorLectura({ name: 'NotFoundException' }), true);
  assert.equal(esErrorLectura({ name: 'NotAllowedError' }), false);
});

test('los errores del lector 2.x se clasifican igual que los DOMException de la cámara', () => {
  const clasificar = (kind: string, cause?: unknown) => clasificarErrorCamara(errorDeEscaner({ kind, message: kind, cause }));
  assert.equal(clasificar('permission-denied'), 'sin-permiso');
  assert.equal(clasificar('insecure-context'), 'sin-permiso');
  assert.equal(clasificar('security'), 'sin-permiso');
  assert.equal(clasificar('no-camera'), 'no-disponible');
  assert.equal(clasificar('overconstrained'), 'no-disponible');
  assert.equal(clasificar('in-use'), 'error');
  assert.equal(clasificar('unknown', { name: 'NotAllowedError' }), 'sin-permiso');
  assert.equal(clasificar('constructor'), 'error');
  assert.equal(errorDeEscaner({ kind: 'unknown', message: 'x' }).name, 'Error');
});

test('la sesión libera tracks al salir y también si el permiso llega tarde', () => {
  let detenciones = 0;
  let listas = 0;
  const listeners = new Map<string, () => void>();
  const pista = { stop: () => { detenciones += 1; } };
  const stream = { getTracks: () => [pista], getVideoTracks: () => [pista] };
  const video = {
    srcObject: null as unknown,
    pause: () => {},
    addEventListener: (evento: string, callback: () => void) => listeners.set(evento, callback),
  };
  const cerrar = protegerSesionVideo(video as unknown as HTMLVideoElement, () => { listas += 1; });
  cerrar();
  video.srcObject = stream;
  listeners.get('loadedmetadata')?.();
  assert.equal(detenciones, 1);
  assert.equal(listas, 0);
  assert.equal(video.srcObject, null);

  const videoActivo = { ...video, srcObject: stream };
  const cerrarActivo = protegerSesionVideo(videoActivo as unknown as HTMLVideoElement, () => { listas += 1; });
  assert.equal(listas, 1);
  cerrarActivo();
  assert.equal(detenciones, 2);
  assert.equal(videoActivo.srcObject, null);
});

test('los errores minificados recuperables del lector conservan getKind', () => {
  assert.equal(esErrorLectura({ name: 'e', getKind: () => 'ChecksumException' }), true);
  assert.equal(esErrorLectura({ name: 'e', getKind: () => 'FormatException' }), true);
  assert.equal(esErrorLectura({ name: 'e', getKind: () => 'CameraError' }), false);
});

test('una carga inicial en la ficha de un árbol cuenta como escaneo QR desde la cámara del teléfono', () => {
  assert.equal(esEntradaDirectaAFicha('/mapa/ficha-arbol/64ecbf2caf059ee883b59c65'), true);
  assert.equal(esEntradaDirectaAFicha('/mapa/ficha-arbol/64ECBF2CAF059EE883B59C65'), true);
  assert.equal(esEntradaDirectaAFicha('/'), false);
  assert.equal(esEntradaDirectaAFicha('/mapa'), false);
  assert.equal(esEntradaDirectaAFicha('/especies'), false);
  assert.equal(esEntradaDirectaAFicha('/mapa/ficha-arbol/no-es-un-id'), false);
  assert.equal(esEntradaDirectaAFicha('/mapa/ficha-arbol/64ecbf2caf059ee883b59c65/extra'), false);
  assert.equal(esEntradaDirectaAFicha(undefined), false);
});
