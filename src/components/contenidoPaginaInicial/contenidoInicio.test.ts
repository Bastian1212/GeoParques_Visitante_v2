import assert from 'node:assert/strict';
import test from 'node:test';
import { fechaEvento, normalizarContenido } from './contenidoInicio.ts';

test('contenido inicial rechaza respuestas incompletas y conserva los campos del contrato', () => {
  assert.equal(normalizarContenido(null), null);
  assert.equal(normalizarContenido([]), null);
  assert.equal(normalizarContenido([{ titulo: 'Título', contenido: { html: true } }]), null);
  assert.deepEqual(normalizarContenido([{ titulo: 'Título', contenido: 'Texto', _id: 'id', urlImagen: 42 }]), {
    titulo: 'Título', contenido: 'Texto', _id: 'id', textoBoton: undefined, botonLeerMas: undefined, urlImagen: undefined,
  });
});

test('eventos usan la fecha del jardín sin sumar un día y respetan idioma', () => {
  assert.equal(fechaEvento('2026-11-21T13:00:00.000Z', 'es')?.dia, '21');
  assert.equal(fechaEvento('2026-11-21T01:00:00.000Z', 'es')?.dia, '20');
  assert.equal(fechaEvento('2026-11-21', 'en')?.dia, '21');
  assert.equal(fechaEvento('2026-08-21', 'en')?.mes, 'aug');
  assert.equal(fechaEvento('2026-02-31', 'es'), null);
  assert.equal(fechaEvento('no es fecha', 'es'), null);
  assert.equal(fechaEvento(null, 'es'), null);
});
