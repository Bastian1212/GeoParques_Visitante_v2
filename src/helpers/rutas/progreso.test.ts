import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import type { Position } from '../../types.ts';
import { CONFIG_RUTA, ESTADO_INICIAL_RUTA, avanzarRuta, partirTrazado, tramoTrazado, prepararRuta, puntoEnAvance, type EstadoRuta, type LecturaRuta, type RutaPreparada } from './progreso.ts';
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

test('quien entra a mitad del sendero no tiene caminado el tramo anterior', () => {
  const preparada = rutaDe([[0, 0], [0, 40], [0, 100]], [[0, 0], [0, 100]]);
  // Fuera del sendero todavía no hay entrada.
  let lectura = avanzarRuta(preparada, ESTADO_INICIAL_RUTA, en(60, 50));
  assert.equal(lectura.estado.entradaM, undefined);
  lectura = avanzarRuta(preparada, lectura.estado, en(0, 50));
  assert.ok(Math.abs((lectura.estado.entradaM ?? 0) - 50) < 1);
  lectura = avanzarRuta(preparada, lectura.estado, en(0, 80));
  assert.ok(Math.abs((lectura.estado.entradaM ?? 0) - 50) < 1);
  const caminado = tramoTrazado(preparada, lectura.estado.entradaM ?? 0, lectura.estado.avanceM);
  assert.equal(caminado.length, 2);
  assert.equal(tramoTrazado(preparada, 0, 50).length, 3);
  assert.deepEqual(tramoTrazado(preparada, 50, 50), []);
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

/** Ruta recta de 400 m con paradas en 0, 200 y 400 y cápsulas después de las paradas indicadas. */
function conCapsulas(despuesDe: number[]): RutaPreparada {
  const { ruta } = rutaDe([[0, 0], [400, 0]], [[0, 0], [200, 0], [400, 0]]);
  return prepararRuta({ ...ruta, capsulas: despuesDe.map((n, i) => ({ id: `c${i + 1}`, nombre: '', relato: '', idiomaRelato: 'es', audio: null, despuesDe: ruta.paradas[n - 1].id })) });
}
/** Recorre las posiciones [x, y, precisión?, narrando?] y anota qué empezó en cada x. */
function sonar(preparada: RutaPreparada, pasos: [number, number, number?, boolean?][], inicial: EstadoRuta = ESTADO_INICIAL_RUTA) {
  let estado = inicial;
  const suena: string[] = [];
  for (const [x, y, precision, narrando] of pasos) {
    const lectura = avanzarRuta(preparada, estado, { ...en(x, y), precision }, CONFIG_RUTA, narrando);
    estado = lectura.estado;
    assert.ok(!(lectura.llegada && lectura.capsula), 'nunca parada y cápsula a la vez');
    if (lectura.llegada) suena.push(`P${lectura.llegada.orden}@${x}`);
    if (lectura.capsula) suena.push(`${lectura.capsula.id}@${x}`);
  }
  return { estado, suena };
}
const pasos = (desde: number, hasta: number, y = 0): [number, number][] =>
  Array.from({ length: Math.abs(hasta - desde) / 10 + 1 }, (_, i) => [desde + Math.sign(hasta - desde) * i * 10, y]);

test('una cápsula suena una vez, poco después de la parada, y no cuenta como parada', () => {
  const { estado, suena } = sonar(conCapsulas([1, 2]), pasos(5, 395));
  assert.deepEqual(suena, ['P1@5', 'c1@35', 'P2@185', 'c2@235', 'P3@385']);
  assert.equal(estado.visitadas.length, 3);
  assert.deepEqual(estado.capsulas, ['c1', 'c2']);
});

test('varias cápsulas del mismo tramo se reparten', () => {
  assert.deepEqual(sonar(conCapsulas([1, 1]), pasos(0, 200)).suena, ['P1@0', 'c1@30', 'c2@120', 'P2@180']);
});

test('una cápsula espera a que termine el relato y se pierde si antes llega la parada', () => {
  const preparada = conCapsulas([1]);
  const narrandoHasta = (metros: number) => pasos(0, 200).map(([x, y]): [number, number, undefined, boolean] => [x, y, undefined, x < metros]);
  assert.deepEqual(sonar(preparada, narrandoHasta(150)).suena, ['P1@0', 'c1@150', 'P2@180']);
  assert.deepEqual(sonar(preparada, narrandoHasta(190)).suena, ['P1@0', 'P2@180']);
});

test('una cápsula no suena de vuelta, fuera del sendero ni con mala precisión', () => {
  const preparada = conCapsulas([1]);
  const hasta20 = sonar(preparada, pasos(0, 20)).estado;
  assert.deepEqual(sonar(preparada, pasos(100, 200, 60), hasta20).suena, [], 'fuera del sendero');
  assert.deepEqual(sonar(preparada, [[110, 0, 50], [120, 0, 8]], hasta20).suena, ['c1@120'], 'espera una lectura precisa');
  // Avanzó con otro relato sonando y se devolvió: no suena caminando hacia atrás.
  const ocupado = sonar(preparada, [[170, 0, 5, true]], hasta20).estado;
  assert.deepEqual(sonar(preparada, [[150, 0], [130, 0], [110, 0]], ocupado).suena, []);
  assert.deepEqual(sonar(preparada, [[150, 0], [172, 0]], ocupado).suena, ['c1@172'], 'al volver a avanzar sí');
});

test('una parada vecina no corta el relato que suena: espera, y no se da por escuchada', () => {
  const preparada = rutaDe([[0, 0], [200, 0]], [[50, 0], [65, 0], [180, 0]]);
  const [p1, p2] = preparada.ruta.paradas;
  const llegada = avanzarRuta(preparada, ESTADO_INICIAL_RUTA, en(50, 0));
  assert.equal(llegada.llegada?.id, p1.id);
  const sonando = avanzarRuta(preparada, llegada.estado, en(52, 0), CONFIG_RUTA, true, { parada: p1, pausada: false });
  assert.equal(sonando.llegada, null);
  assert.equal(sonando.enEspera?.id, p2.id);
  assert.deepEqual(sonando.estado.visitadas, [p1.id]);
  assert.equal(sonando.proxima?.id, p2.id);
  // En pausa y al lado también espera; si ya se alejó, la parada siguiente manda.
  assert.equal(avanzarRuta(preparada, llegada.estado, en(52, 0), CONFIG_RUTA, true, { parada: p1, pausada: true }).enEspera?.id, p2.id);
  assert.equal(avanzarRuta(preparada, { ...llegada.estado, avanceM: 175 }, en(178, 0), CONFIG_RUTA, true, { parada: p1, pausada: true }).llegada?.orden, 3);
  // Una cápsula sí se interrumpe al llegar.
  assert.equal(avanzarRuta(preparada, llegada.estado, en(60, 0), CONFIG_RUTA, true, null).llegada?.id, p2.id);
});
