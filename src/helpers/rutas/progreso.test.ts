import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import type { Position } from '../../types.ts';
import { CONFIG_RUTA, ESTADO_INICIAL_RUTA, avanzarRuta, partirTrazado, prepararRuta, puntoEnAvance, type EstadoRuta, type LecturaRuta, type RutaPreparada } from './progreso.ts';
import { rutaNarrada, type RutaNarrada } from './ruta.ts';

const senderos = JSON.parse(readFileSync(new URL('../../../dev/mock-api/fixtures/senderos.json', import.meta.url), 'utf8'));
const M_LAT = 1 / 111320;
const ORIGEN = { lat: -39.804, lng: -73.25 };
const M_LNG = 1 / (111320 * Math.cos((ORIGEN.lat * Math.PI) / 180));
/** Punto a x metros al este e y metros al norte del origen. */
const en = (x: number, y: number): Position => ({ lat: ORIGEN.lat + y * M_LAT, lng: ORIGEN.lng + x * M_LNG });
const id = (n: number) => n.toString(16).padStart(24, '0');

/** Ruta sintética a partir de puntos en metros y paradas como [x, y]. */
function rutaDe(puntos: [number, number][], paradas: [number, number][]): RutaPreparada {
  const ruta = rutaNarrada({
    _id: id(1),
    name: 'Prueba',
    path: { type: 'LineString', coordinates: puntos.map(([x, y]) => { const p = en(x, y); return [p.lng, p.lat]; }) },
    stops: paradas.map(([x, y], i) => { const p = en(x, y); return { _id: id(100 + i), order: i + 1, name: { es: `P${i + 1}` }, story: { es: 'relato' }, geometry: { type: 'Point', coordinates: [p.lng, p.lat] } }; }),
  }, 'es');
  assert.ok(ruta);
  return prepararRuta(ruta);
}

/** Posiciones cada `pasoM` metros a lo largo del trazado, con un vaivén lateral de ±3 m (ruido del GPS). */
function caminar(ruta: RutaNarrada, pasoM = 5): Position[] {
  const lecturas: Position[] = [];
  const t = ruta.trazado;
  let n = 0;
  for (let i = 1; i < t.length; i++) {
    const dLat = t[i].lat - t[i - 1].lat;
    const dLng = t[i].lng - t[i - 1].lng;
    const largo = Math.hypot(dLat / M_LAT, dLng / M_LNG);
    for (let d = 0; d < largo; d += pasoM) {
      const f = d / largo;
      const ruido = (n++ % 2 === 0 ? 3 : -3) * M_LAT;
      lecturas.push({ lat: t[i - 1].lat + f * dLat + ruido, lng: t[i - 1].lng + f * dLng });
    }
  }
  lecturas.push(t[t.length - 1]);
  return lecturas;
}

function recorrer(preparada: RutaPreparada, posiciones: Position[], inicial: EstadoRuta = ESTADO_INICIAL_RUTA) {
  let estado = inicial;
  const lecturas: LecturaRuta[] = [];
  for (const posicion of posiciones) {
    const lectura = avanzarRuta(preparada, estado, posicion);
    lecturas.push(lectura);
    estado = lectura.estado;
  }
  return { estado, lecturas, llegadas: lecturas.flatMap((l) => (l.llegada ? [l.llegada.orden] : [])) };
}

test('caminando la ruta de prueba suenan las 5 paradas en orden, una vez cada una', () => {
  const ruta = rutaNarrada(senderos[1], 'es');
  assert.ok(ruta);
  const preparada = prepararRuta(ruta);
  const esperados = [0, 429, 516, 567, 700]; // medidos a mano sobre el trazado
  [...preparada.avanceParada.values()].forEach((m, i) => assert.ok(Math.abs(m - esperados[i]) <= 10, `parada ${i + 1} a ${Math.round(m)} m`));
  const { llegadas, lecturas } = recorrer(preparada, caminar(ruta));
  assert.deepEqual(llegadas, [1, 2, 3, 4, 5]);
  assert.ok(lecturas.every((l) => !l.estado.fueraDeRuta), 'el ruido normal del GPS no cuenta como salirse');
  const final = lecturas[lecturas.length - 1];
  assert.equal(final.terminada, true);
  assert.equal(final.restanteM, 0);
  assert.equal(final.proxima, null);
});

test('indica la próxima parada y cuánto falta por el sendero', () => {
  const preparada = rutaDe([[0, 0], [300, 0]], [[0, 0], [200, 0]]);
  const inicio = avanzarRuta(preparada, ESTADO_INICIAL_RUTA, en(0, 0));
  assert.equal(inicio.llegada?.orden, 1);
  assert.equal(inicio.proxima?.orden, 2);
  assert.equal(inicio.distanciaProximaM, 200);
  const enCamino = avanzarRuta(preparada, inicio.estado, en(120, 2));
  assert.equal(enCamino.llegada, null);
  assert.equal(enCamino.distanciaProximaM, 80);
  assert.equal(enCamino.restanteM, 180);
});

test('avisa al salir del sendero con histéresis y congela el avance mientras tanto', () => {
  const preparada = rutaDe([[0, 0], [300, 0]], [[250, 0]]);
  let estado = avanzarRuta(preparada, ESTADO_INICIAL_RUTA, en(100, 0)).estado;
  const pasos = [[100, 30, false], [100, 40, true], [100, 25, true], [130, 15, false]] as const;
  for (const [x, y, fuera] of pasos) {
    const lectura = avanzarRuta(preparada, estado, en(x, y));
    assert.equal(lectura.estado.fueraDeRuta, fuera, `a ${y} m del sendero`);
    if (fuera) assert.equal(Math.round(lectura.estado.avanceM), 100, 'fuera del sendero no avanza');
    estado = lectura.estado;
  }
  assert.equal(Math.round(estado.avanceM), 130);
});

test('en un circuito el inicio no salta al final, y la parada final suena al cerrar la vuelta', () => {
  // Cuadrado de 100 m de lado: empieza y termina en (0, 0). La parada 3 queda a 8 m del inicio.
  const preparada = rutaDe([[0, 0], [100, 0], [100, 100], [0, 100], [0, 0]], [[0, 0], [100, 100], [0, 8]]);
  const inicio = avanzarRuta(preparada, ESTADO_INICIAL_RUTA, en(1, 1));
  assert.ok(inicio.estado.avanceM < 10, 'al partir va al comienzo, no al final del circuito');
  assert.deepEqual([inicio.llegada?.orden], [1], 'la parada final, aunque esté al lado, no suena al partir');
  const vuelta = [en(50, 0), en(100, 0), en(100, 50), en(100, 100), en(50, 100), en(0, 100), en(0, 50), en(0, 20), en(0, 8)];
  const { llegadas, estado } = recorrer(preparada, vuelta, inicio.estado);
  assert.deepEqual(llegadas, [2, 3]);
  assert.equal(estado.visitadas.length, 3);
});

test('en un sendero de ida y vuelta, la parada de la vuelta no suena en la ida', () => {
  // Ida 200 m al este por y=0 y vuelta por y=4. La parada 2 (de la vuelta) queda junto a la 1.
  const preparada = rutaDe([[0, 0], [200, 0], [200, 4], [0, 4]], [[50, 0], [50, 4]]);
  const ida = recorrer(preparada, [en(0, 0), en(25, 0), en(50, 1), en(52, 1), en(100, 0), en(200, 2)]);
  assert.deepEqual(ida.llegadas, [1]);
  const vuelta = recorrer(preparada, [en(150, 4), en(100, 4), en(51, 4)], ida.estado);
  assert.deepEqual(vuelta.llegadas, [2]);
});

test('una lectura imprecisa no dispara la parada; la siguiente precisa sí', () => {
  const preparada = rutaDe([[0, 0], [300, 0]], [[100, 0]]);
  const estado = avanzarRuta(preparada, ESTADO_INICIAL_RUTA, en(60, 0)).estado;
  const imprecisa = avanzarRuta(preparada, estado, { ...en(100, 0), precision: 50 });
  assert.equal(imprecisa.llegada, null);
  const precisa = avanzarRuta(preparada, imprecisa.estado, { ...en(100, 0), precision: 8 });
  assert.equal(precisa.llegada?.orden, 1);
  assert.equal(precisa.terminada, true);
});

test('quien entra a mitad de camino retoma desde ahí', () => {
  const preparada = rutaDe([[0, 0], [600, 0]], [[0, 0], [200, 0], [400, 0], [550, 0]]);
  const lectura = avanzarRuta(preparada, ESTADO_INICIAL_RUTA, en(398, 3));
  assert.equal(lectura.llegada?.orden, 3);
  assert.ok(Math.abs(lectura.estado.avanceM - 398) < 2);
  assert.equal(lectura.proxima?.orden, 4, 'sigue hacia adelante; las paradas que quedaron atrás no son la próxima');
  assert.equal(lectura.distanciaProximaM, 152);
  assert.equal(lectura.terminada, false);
});

test('parte el trazado en lo caminado y lo que falta, sin perder puntos', () => {
  const preparada = rutaDe([[0, 0], [0, 40], [0, 100]], [[0, 100]]);
  const { hecho, porHacer } = partirTrazado(preparada, 50);
  const corte = puntoEnAvance(preparada, 50);
  assert.deepEqual(hecho.at(-1), corte);
  assert.deepEqual(porHacer[0], corte);
  assert.ok(Math.abs(corte.lat - en(0, 50).lat) < 1e-6); // ~0,1 m
  assert.equal(hecho.length, 3);
  assert.deepEqual(partirTrazado(preparada, 0), { hecho: [], porHacer: preparada.ruta.trazado });
  assert.deepEqual(partirTrazado(preparada, 1e6), { hecho: preparada.ruta.trazado, porHacer: [] });
});

test('en un circuito, un atajo hacia el final no salta paradas hasta confirmarse', () => {
  // Cuadrado que termina cerca de donde empezó; paradas en el primer lado y en el lado derecho.
  const preparada = rutaDe([[0, 0], [0, 200], [100, 200], [100, 0], [10, 0]], [[0, 50], [0, 150], [100, 100]]);
  let estado = recorrer(preparada, [en(0, 0), en(0, 25), en(0, 50)]).estado;
  assert.equal(estado.visitadas.length, 1);
  const avanceAntes = estado.avanceM;

  // A 40 m del primer lado y a 3 m del tramo final: una lectura sola no mueve el avance.
  let lectura = avanzarRuta(preparada, estado, en(40, 3));
  assert.equal(lectura.estado.avanceM, avanceAntes);
  assert.equal(lectura.estado.fueraDeRuta, false);
  assert.equal(lectura.proxima?.nombre, 'P2');

  // Con lecturas seguidas allá (las que pide la configuración) ahora sí va por el tramo final.
  estado = lectura.estado;
  for (let i = 1; i < CONFIG_RUTA.lecturasParaSaltar - 1; i++) { lectura = avanzarRuta(preparada, estado, en(40, 3)); estado = lectura.estado; }
  assert.equal(estado.avanceM, avanceAntes);
  estado = avanzarRuta(preparada, estado, en(40, 3)).estado;
  assert.ok(estado.avanceM > 500);

  // Volver al primer lado antes de confirmar reinicia la cuenta.
  const otra = recorrer(preparada, [en(0, 0), en(0, 25), en(0, 50)]).estado;
  const ida = avanzarRuta(preparada, otra, en(40, 3)).estado;
  const vuelta = avanzarRuta(preparada, ida, en(0, 55)).estado;
  assert.equal(avanzarRuta(preparada, vuelta, en(40, 3)).estado.avanceM, vuelta.avanceM);
});
