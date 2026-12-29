import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Boton } from '../components/ui/index.ts';
import { ArrowLeft, Headphones, Play } from '../components/ui/iconos.ts';
import MapaRuta from '../components/rutas/MapaRuta';
import DatosRuta from '../components/rutas/DatosRuta';
import FotoRuta from '../components/rutas/FotoRuta';
import HojaParada from '../components/rutas/HojaParada';
import TarjetaGuia, { Avance } from '../components/rutas/TarjetaGuia';
import ResumenRuta from '../components/rutas/ResumenRuta';
import { LEJOS_M, datosRuta, distanciaTexto } from '../components/rutas/formato.ts';
import { puntoEnAvance } from '../helpers/rutas/progreso.ts';
import { claveRecorrido, leerRecorrido } from '../helpers/rutas/guardado.ts';
import { partesNombre } from '../helpers/rutas/nombre.ts';
import { distanciaMetros } from '../helpers/geo/distancia.ts';
import type { Capsula } from '../helpers/rutas/ruta.ts';
import useConsulta from '../hooks/useConsulta';
import useRutas from '../hooks/rutas/useRutas';
import useRecorrido from '../hooks/rutas/useRecorrido';
import useNarracion from '../hooks/rutas/useNarracion';
import usePantallaEncendida from '../hooks/rutas/usePantallaEncendida';

const guardadoDe = (id: string) => { try { return window.sessionStorage.getItem(claveRecorrido(id)); } catch { return null; } };

// Se guía al inicio si la parada 1 no queda mucho más lejos que el punto más cercano del sendero.
const MARGEN_INICIO_M = 50;
// La misma consulta de la variante `lateral:` de estilos.css.
const CONSULTA_LATERAL = '(min-width: 1024px), (min-width: 640px) and (max-height: 480px)';
// Durante el recorrido, la guía y la hoja de cada parada ocupan el mismo lugar junto al mapa.
const PANEL = 'lateral:inset-x-auto lateral:bottom-3 lateral:left-[calc(env(safe-area-inset-left)+12px)] lateral:top-3 lateral:w-[min(420px,46vw)]';
const HOJA_EN_PANEL = `${PANEL} lateral:mx-0 lateral:max-h-none lateral:max-w-none lateral:[&>div:first-child]:hidden`;
// En el detalle va sobre el mapa, para no tapar la lista de paradas.
const HOJA_SOBRE_MAPA = 'lg:inset-x-auto lg:bottom-4 lg:right-4 lg:mx-0 lg:w-[calc(42%-32px)] lg:min-w-[368px]';

/** Una ruta narrada: primero el detalle; al comenzar, la guía en el mapa con cada parada narrada. */
export default function PaginaRuta() {
  const { id = '' } = useParams();
  const { t, i18n } = useTranslation();
  const lateral = useConsulta(CONSULTA_LATERAL);
  const { estado: carga, rutas, reintentar } = useRutas();
  const ruta = useMemo(() => rutas.find((r) => r.id === id.toLowerCase()) ?? null, [rutas, id]);
  const narracion = useNarracion();
  const sonando = narracion.estado === 'sonando' || narracion.estado === 'pausada';
  const recorrido = useRecorrido(ruta, narracion.estado);
  // Id de la parada o la cápsula cuya hoja está abierta.
  const [abierto, setAbierto] = useState<string | null>(null);
  const [aviso, setAviso] = useState('');
  // En el detalle, la parada que se mira con el mouse en la lista: se destaca en el mapa.
  const [miradaId, setMiradaId] = useState<string | null>(null);
  const verResumen = recorrido.activo && recorrido.terminada && abierto === null;
  const pantalla = usePantallaEncendida(recorrido.activo && !verResumen);
  const tituloResumen = useRef<HTMLDivElement>(null);

  // Cada llegada (por GPS o a mano) abre su parada y empieza el relato.
  const { narrar, precargar } = narracion;
  const vezLlegada = recorrido.llegada?.vez;
  useEffect(() => {
    const parada = recorrido.llegada?.parada;
    if (!parada || !ruta) return;
    setAbierto(parada.id);
    setAviso(t('app.rutas.guia.llegaste', { numero: ruta.paradas.findIndex(({ id: idParada }) => idParada === parada.id) + 1, nombre: parada.nombre }));
    narrar(parada);
    // Solo al llegar: no se vuelve a narrar si cambia el idioma o la ruta se vuelve a armar.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [vezLlegada]);

  // Una cápsula suena mientras se camina: no abre hoja, y cierra la de la parada que ya terminó.
  const { vecesCapsula } = recorrido;
  useEffect(() => {
    const { capsula } = recorrido;
    if (!capsula) return;
    setAbierto(null);
    setAviso(t('app.rutas.guia.enCamino', { nombre: capsula.nombre }));
    narrar(capsula);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [vecesCapsula]);

  // Durante el recorrido se adelanta solo lo que viene: la próxima parada y la cápsula de antes.
  const siguiente = ruta?.paradas.find((parada) => !recorrido.visitadas.has(parada.id));
  const proxima = recorrido.proxima && !recorrido.visitadas.has(recorrido.proxima.id) ? recorrido.proxima : siguiente ?? null;
  const anterior = ruta && proxima ? ruta.paradas[ruta.paradas.indexOf(proxima) - 1] : undefined;
  const capsulaQueViene = ruta?.capsulas.find((capsula) => capsula.despuesDe === anterior?.id && !recorrido.avance.capsulas.includes(capsula.id)) ?? null;
  const audioCapsula = capsulaQueViene?.audio;
  const audioProxima = proxima?.audio;
  useEffect(() => {
    precargar(recorrido.activo ? [audioCapsula, audioProxima].filter((url): url is string => Boolean(url)) : []);
  }, [precargar, recorrido.activo, audioCapsula, audioProxima]);

  useEffect(() => {
    if (verResumen) tituloResumen.current?.querySelector<HTMLElement>('h2')?.focus();
  }, [verResumen]);

  if (!ruta) {
    return (
      <div className="mx-auto max-w-xl px-6 pb-10 pt-[calc(env(safe-area-inset-top)+32px)]">
        {carga === 'cargando' ? <p role="status" className="text-tinta-suave">{t('app.rutas.cargando')}</p> : (
          <>
            <p className="leading-relaxed">{carga === 'error' ? t('app.rutas.error') : t('app.rutas.noEncontrada')}</p>
            <div className="mt-5 flex gap-2.5">
              {carga === 'error' && <Boton onClick={reintentar}>{t('app.rutas.reintentar')}</Boton>}
              <Boton as={Link} to="/rutas" variante="secundario">{t('app.rutas.verRutas')}</Boton>
            </div>
          </>
        )}
      </div>
    );
  }

  const { preparada } = recorrido;
  const total = ruta.paradas.length;
  const paradaAbierta = ruta.paradas.find(({ id: idParada }) => idParada === abierto) ?? null;
  const capsulaAbierta = ruta.capsulas.find(({ id: idCapsula }) => idCapsula === abierto) ?? null;
  const numeroDe = (idParada: string) => ruta.paradas.findIndex(({ id: otra }) => otra === idParada) + 1;
  const pendiente = (parada: { id: string }) => !recorrido.visitadas.has(parada.id);
  // Después de una parada se sugiere la que le sigue en el orden; si todas las de adelante ya se
  // escucharon, la primera que haya quedado atrás.
  const indiceAbierta = paradaAbierta ? ruta.paradas.indexOf(paradaAbierta) : -1;
  const despuesDeAbierta = ruta.paradas.slice(indiceAbierta + 1).find(pendiente) ?? siguiente;

  function comenzar() {
    // Dentro del toque: iPhone solo deja hablar y avisar después de un gesto del visitante.
    narracion.desbloquear();
    setAbierto(null);
    recorrido.comenzar();
  }

  // Desde el detalle una cápsula se escucha con su hoja abierta, sin comenzar el recorrido.
  function abrirCapsula(capsula: Capsula) {
    setAbierto(capsula.id);
    narracion.narrar(capsula);
  }

  function omitirCapsula() {
    narracion.detener();
    recorrido.omitirCapsula();
  }

  function terminar() {
    narracion.detener();
    setAbierto(null);
    recorrido.terminar();
  }

  if (!recorrido.activo || !preparada) {
    const conAvance = leerRecorrido(guardadoDe(ruta.id), ruta) !== null;
    return (
      <div className="bg-liquen pb-[calc(150px+env(safe-area-inset-bottom))] lg:grid lg:min-h-screen lg:grid-cols-[minmax(0,1fr)_minmax(400px,42%)] lg:grid-rows-[auto_auto_1fr] lg:pb-0 [@media(max-height:480px)]:pb-12">
        <header className="relative isolate flex min-h-[320px] flex-col justify-end overflow-hidden bg-bosque-900 px-6 pb-7 pt-[calc(env(safe-area-inset-top)+88px)] text-white sm:min-h-[min(380px,72svh)] sm:px-8 lg:min-h-[min(400px,55svh)] lg:px-12 lg:pb-10">
          <FotoRuta ruta={ruta} indice={rutas.indexOf(ruta)} prioritaria className="mov-hero-foto -z-20" />
          <div aria-hidden="true" className="absolute inset-0 -z-10 bg-linear-to-t from-bosque-900/90 to-bosque-900/15" />
          <Link
            to="/rutas"
            aria-label={t('app.rutas.volver')}
            className="mov-control absolute left-6 top-[calc(env(safe-area-inset-top)+16px)] grid h-11 w-11 place-items-center rounded-full bg-white/95 text-tinta shadow-suave focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-bosque-900 sm:left-8 lg:left-12 lg:top-8"
          >
            <ArrowLeft aria-hidden="true" size={20} />
          </Link>
          <h1 className="max-w-3xl text-balance font-display text-[40px] font-bold leading-none font-stretch-75% sm:text-[52px] xl:text-[64px]">{ruta.nombre}</h1>
          <DatosRuta datos={datosRuta(t, ruta, i18n.language)} className="mt-3 text-[15px] text-white/85 lg:text-base" />
        </header>

        <div className="px-6 pt-6 sm:px-8 lg:px-12 lg:pt-9">
          {ruta.descripcion && <p className="max-w-prose leading-relaxed text-tinta-suave lg:text-lg lg:leading-relaxed">{ruta.descripcion}</p>}
          {/* En teléfono el botón queda siempre a mano, abajo. En computador, o con el teléfono acostado
              (donde taparía media pantalla), va con el texto. */}
          <div className="fixed inset-x-0 bottom-0 z-20 bg-linear-to-t from-liquen from-70% to-transparent px-6 pb-[calc(20px+env(safe-area-inset-bottom))] pt-6 text-center lg:static lg:mt-7 lg:flex lg:flex-wrap lg:items-center lg:gap-x-5 lg:gap-y-2 lg:bg-none lg:p-0 lg:text-left [@media(max-height:480px)]:static [@media(max-height:480px)]:bg-none [@media(max-height:480px)]:px-0 [@media(max-height:480px)]:pb-0">
            <Boton icono={Play} tamano="lg" className="w-full max-w-xl lg:w-auto" onClick={comenzar}>{conAvance ? t('app.rutas.continuar') : t('app.rutas.comenzar')}</Boton>
            <p className="mt-2 text-sm text-tinta-suave lg:mt-0">{t('app.rutas.notaComenzar')}</p>
          </div>
        </div>

        {/* En teléfono el mapa es una vista fija de la ruta: si se pudiera arrastrar, atraparía el
            dedo de quien solo quiere seguir bajando. Al comenzar se abre completo. */}
        <div className="pointer-events-none isolate mx-6 mt-7 h-[280px] overflow-hidden rounded-3xl sm:mx-8 sm:h-[380px] [&_.leaflet-control]:pointer-events-auto lg:pointer-events-auto lg:sticky lg:top-0 lg:col-start-2 lg:row-span-3 lg:row-start-1 lg:m-0 lg:h-screen lg:rounded-none">
          {preparada && <MapaRuta preparada={preparada} proximaId={miradaId} className="h-full w-full" />}
        </div>

        <section aria-labelledby="paradas-ruta" className="px-6 pt-9 sm:px-8 lg:px-12 lg:pb-16 lg:pt-12">
          <h2 id="paradas-ruta" className="font-display text-[32px] font-bold leading-tight text-bosque-900 font-stretch-75%">{t('app.rutas.listaParadas')}</h2>
          {/* Las paradas como un camino: una línea las une y los números son los del mapa, donde se
              destaca la parada que se mira con el mouse. */}
          <ol className="mt-5 max-w-2xl" onPointerLeave={() => setMiradaId(null)}>
            {ruta.paradas.map((parada, i) => {
              const { titulo, cientifico, detalle } = partesNombre(parada.nombre);
              const capsulas = ruta.capsulas.filter(({ despuesDe }) => despuesDe === parada.id);
              return (
                <li key={parada.id} onPointerEnter={({ pointerType }) => { if (pointerType === 'mouse') setMiradaId(parada.id); }} className="group relative pb-7 pl-12 before:absolute before:bottom-0 before:left-[15px] before:top-8 before:w-0.5 before:bg-borde last:pb-0 last:before:hidden">
                  <span aria-hidden="true" className="absolute left-0 top-0 grid h-8 w-8 place-items-center rounded-full border-2 border-bosque-700 bg-white text-sm font-bold text-bosque-700 transition-colors group-hover:bg-bosque-700 group-hover:text-white">{i + 1}</span>
                  <div className="flex items-baseline justify-between gap-4 pt-0.5">
                    <p className="text-pretty font-display text-[22px] font-bold leading-[1.15] text-tinta font-stretch-75%">{titulo}</p>
                    <span className="shrink-0 text-sm tabular-nums text-tinta-suave">{distanciaTexto(t, preparada?.avanceParada.get(parada.id) ?? 0, i18n.language)}</span>
                  </div>
                  {cientifico && <p className="mt-1 flex flex-wrap gap-x-3 text-[15px] leading-snug text-tinta-suave"><i lang="la">{cientifico}</i>{detalle && <span>{detalle}</span>}</p>}
                  {capsulas.map((capsula) => (
                    <button key={capsula.id} type="button" onClick={() => abrirCapsula(capsula)} className="mov-control mt-4 flex min-h-11 max-w-full items-center gap-2.5 rounded-full bg-musgo py-2 pl-3.5 pr-5 text-left text-[15px] font-bold leading-snug text-bosque-700 hover:bg-[#D6E6D9] focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-bosque-700 focus-visible:ring-offset-2">
                      <Headphones aria-hidden="true" size={18} className="shrink-0" />{capsula.nombre}
                    </button>
                  ))}
                </li>
              );
            })}
          </ol>
        </section>
        <HojaParada
          relato={capsulaAbierta}
          antetitulo={t('app.rutas.capsula.antetitulo')}
          textoBoton={t('app.rutas.capsula.volver')}
          className={HOJA_SOBRE_MAPA}
          narracion={narracion}
          onCerrar={() => { narracion.detener(); setAbierto(null); }}
        />
      </div>
    );
  }

  const { lectura } = recorrido;
  const distancia = lectura && proxima && lectura.proxima?.id === proxima.id && lectura.distanciaProximaM !== null
    ? { metros: lectura.distanciaProximaM, porSendero: !lectura.estado.fueraDeRuta }
    : null;
  const fueraDeRutaM = recorrido.avance.fueraDeRuta && lectura ? Math.round(lectura.distanciaAlTrazadoM) : null;
  // Sin haber escuchado nada y fuera del sendero se le guía a la parada 1, salvo que ya esté
  // más adentro y el sendero le quede bastante más cerca: ahí entra por donde está, sin devolverse.
  const { posicion } = recorrido.gps;
  const inicio = ruta.paradas[0];
  const sinEmpezar = fueraDeRutaM !== null && recorrido.visitadas.size === 0 && posicion && inicio;
  const hastaInicioM = sinEmpezar ? Math.round(distanciaMetros(posicion, inicio.posicion)) : null;
  const alInicio = hastaInicioM !== null && fueraDeRutaM !== null && hastaInicioM <= fueraDeRutaM + MARGEN_INICIO_M;
  const inicioM = alInicio || (fueraDeRutaM ?? 0) > LEJOS_M ? hastaInicioM : null;
  const entrada = sinEmpezar && !alInicio && lectura && recorrido.preparada ? puntoEnAvance(recorrido.preparada, lectura.avanceCercanoM) : null;
  const indice = rutas.indexOf(ruta);
  const enCurso = recorrido.capsula ?? recorrido.llegada?.parada ?? null;

  return (
    <div className="fixed inset-0">
      <MapaRuta
        preparada={preparada}
        avanceM={recorrido.avance.avanceM}
        desdeM={recorrido.avance.entradaM}
        visitadas={recorrido.visitadas}
        proximaId={proxima?.id ?? null}
        posicion={recorrido.gps.posicion}
        fueraDeRuta={fueraDeRutaM !== null && fueraDeRutaM <= LEJOS_M}
        destino={alInicio ? inicio.posicion : entrada}
        margen={lateral ? [0, 0] : [70, verResumen ? 440 : 330]}
        conPanel={lateral}
        className="h-full w-full"
      />
      <p className="sr-only" role="status">{aviso}</p>
      {!lateral && !verResumen && (
        <div className="pointer-events-none absolute inset-x-0 top-0 z-1000 px-4 pt-[calc(env(safe-area-inset-top)+16px)]">
          <div className="pointer-events-auto mx-auto flex h-[52px] max-w-xl items-center gap-2 rounded-full bg-white pl-5 pr-1 shadow-flotante">
            <Avance escuchadas={recorrido.visitadas.size} total={total} className="flex-1 text-bosque-700" />
            <button type="button" onClick={terminar} className="mov-control h-11 shrink-0 rounded-full px-4 text-[15px] font-bold text-tinta-suave hover:bg-liquen focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-bosque-700">{t('app.rutas.guia.terminar')}</button>
          </div>
        </div>
      )}
      <div ref={tituloResumen} className={`pointer-events-none absolute inset-x-0 bottom-0 z-1000 ${PANEL}`}>
        <div className="mx-auto max-w-xl lateral:h-full lateral:max-w-none">
          {verResumen ? (
            <ResumenRuta ruta={ruta} indice={indice} faltan={ruta.paradas.filter(pendiente)} onEscuchar={recorrido.escuchar} escuchadas={recorrido.visitadas.size} minutos={Math.round((Date.now() - recorrido.inicio) / 60000)} caminadoM={recorrido.avance.entradaM === undefined ? null : recorrido.avance.avanceM - recorrido.avance.entradaM} onSalir={terminar} />
          ) : (
            <TarjetaGuia
              ruta={ruta}
              indice={indice}
              lateral={lateral}
              visitadas={recorrido.visitadas}
              proxima={proxima}
              distancia={distancia}
              fueraDeRutaM={fueraDeRutaM}
              inicioM={inicioM}
              estadoGps={recorrido.gps.estado}
              pantalla={pantalla}
              escuchando={sonando && enCurso && abierto === null ? {
                nombre: enCurso.nombre,
                estado: narracion.estado,
                progreso: narracion.progreso,
                pausar: narracion.pausar,
                continuar: narracion.continuar,
                abrir: () => setAbierto(enCurso.id),
                omitir: recorrido.capsula ? omitirCapsula : undefined,
              } : null}
              onEscuchar={recorrido.escuchar}
              capsula={capsulaQueViene}
              onEscucharCapsula={recorrido.escucharCapsula}
              onTerminar={terminar}
            />
          )}
        </div>
      </div>
      <HojaParada
        relato={paradaAbierta ?? capsulaAbierta}
        antetitulo={paradaAbierta ? t('app.rutas.parada.numero', { numero: numeroDe(paradaAbierta.id), total }) : t('app.rutas.capsula.antetitulo')}
        textoBoton={!paradaAbierta ? t('app.rutas.capsula.seguir') : despuesDeAbierta && !recorrido.terminada ? t('app.rutas.parada.seguir', { numero: numeroDe(despuesDeAbierta.id) }) : t('app.rutas.parada.verResumen')}
        narracion={narracion}
        // El resumen no tiene controles de audio: al pasar a él, el relato se calla.
        onCerrar={() => { if (recorrido.terminada) narracion.detener(); setAbierto(null); }}
        className={HOJA_EN_PANEL}
      />
    </div>
  );
}
