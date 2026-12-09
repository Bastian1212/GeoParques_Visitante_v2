import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Boton } from '../components/ui/index.ts';
import { ArrowLeft, Play } from '../components/ui/iconos.ts';
import MapaRuta from '../components/rutas/MapaRuta';
import DatosRuta from '../components/rutas/DatosRuta';
import HojaParada from '../components/rutas/HojaParada';
import TarjetaGuia from '../components/rutas/TarjetaGuia';
import ResumenRuta from '../components/rutas/ResumenRuta';
import { datosRuta, distanciaTexto } from '../components/rutas/formato.ts';
import { claveRecorrido, leerRecorrido } from '../helpers/rutas/guardado.ts';
import useRutas from '../hooks/rutas/useRutas';
import useRecorrido from '../hooks/rutas/useRecorrido';
import useNarracion from '../hooks/rutas/useNarracion';
import usePantallaEncendida from '../hooks/rutas/usePantallaEncendida';

const guardadoDe = (id: string) => { try { return window.sessionStorage.getItem(claveRecorrido(id)); } catch { return null; } };

/** Una ruta narrada: primero el detalle; al comenzar, la guía en el mapa con cada parada narrada. */
export default function PaginaRuta() {
  const { id = '' } = useParams();
  const { t, i18n } = useTranslation();
  const { estado: carga, rutas, reintentar } = useRutas();
  const ruta = useMemo(() => rutas.find((r) => r.id === id.toLowerCase()) ?? null, [rutas, id]);
  const recorrido = useRecorrido(ruta);
  const narracion = useNarracion();
  const [paradaAbierta, setParadaAbierta] = useState<string | null>(null);
  const [aviso, setAviso] = useState('');
  const verResumen = recorrido.activo && recorrido.terminada && paradaAbierta === null;
  const pantalla = usePantallaEncendida(recorrido.activo && !verResumen);
  const tituloResumen = useRef<HTMLDivElement>(null);

  // Cada llegada (por GPS o a mano) abre su parada y empieza el relato.
  const { narrar } = narracion;
  const vezLlegada = recorrido.llegada?.vez;
  useEffect(() => {
    const parada = recorrido.llegada?.parada;
    if (!parada || !ruta) return;
    setParadaAbierta(parada.id);
    setAviso(t('app.rutas.guia.llegaste', { numero: ruta.paradas.findIndex(({ id: idParada }) => idParada === parada.id) + 1, nombre: parada.nombre }));
    narrar(parada.relato, parada.idiomaRelato);
    // Solo al llegar: no se vuelve a narrar si cambia el idioma o la ruta se vuelve a armar.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [vezLlegada]);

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
  const abierta = ruta.paradas.find(({ id: idParada }) => idParada === paradaAbierta) ?? null;
  const numeroDe = (idParada: string) => ruta.paradas.findIndex(({ id: otra }) => otra === idParada) + 1;
  const pendiente = (parada: { id: string }) => !recorrido.visitadas.has(parada.id);
  const siguiente = ruta.paradas.find(pendiente);
  // Después de una parada se sugiere la que le sigue en el orden; si todas las de adelante ya se
  // escucharon, la primera que haya quedado atrás.
  const indiceAbierta = abierta ? ruta.paradas.indexOf(abierta) : -1;
  const despuesDeAbierta = ruta.paradas.slice(indiceAbierta + 1).find(pendiente) ?? siguiente;

  function comenzar() {
    // Dentro del toque: iPhone solo deja hablar y avisar después de un gesto del visitante.
    narracion.desbloquear();
    recorrido.comenzar();
  }

  function terminar() {
    narracion.detener();
    setParadaAbierta(null);
    recorrido.terminar();
  }

  if (!recorrido.activo || !preparada) {
    const conAvance = leerRecorrido(guardadoDe(ruta.id), ruta) !== null;
    return (
      <div className="bg-liquen lg:grid lg:min-h-screen lg:grid-cols-[minmax(0,1fr)_440px]">
        <div className="relative h-[240px] lg:sticky lg:top-0 lg:order-2 lg:h-screen">
          {preparada && <MapaRuta preparada={preparada} margen={[56, 12]} className="h-full w-full" />}
          <Link
            to="/rutas"
            aria-label={t('app.rutas.volver')}
            className="mov-control absolute left-4 top-[calc(env(safe-area-inset-top)+16px)] z-1000 grid h-11 w-11 place-items-center rounded-full bg-white/95 text-tinta shadow-[0_2px_10px_rgba(22,58,42,0.12)] focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-bosque-700"
          >
            <ArrowLeft aria-hidden="true" size={20} />
          </Link>
        </div>
        <div className="px-5 pb-[calc(150px+env(safe-area-inset-bottom))] pt-5 lg:px-10 lg:pt-12">
          <h1 className="font-display text-[22px] font-semibold leading-[1.15] tracking-[-0.01em] text-bosque-900">{ruta.nombre}</h1>
          <DatosRuta datos={datosRuta(t, ruta, i18n.language)} className="mt-1.5 text-[13px] text-[#5B6A61]" />
          {ruta.descripcion && <p className="mt-3 max-w-prose text-[15px] leading-relaxed text-[#3D4C43]">{ruta.descripcion}</p>}
          <h2 className="mt-[22px] text-[13px] font-bold text-[#5B6A61]">{t('app.rutas.listaParadas')}</h2>
          {/* Las paradas como un camino: una línea que las une y los metros desde el inicio. */}
          <ol className="mt-2.5">
            {ruta.paradas.map((parada, i) => (
              <li
                key={parada.id}
                className="relative flex items-baseline justify-between gap-3 pb-4 pl-[22px] text-[15px] before:absolute before:-bottom-0.5 before:left-1 before:top-3 before:w-[1.5px] before:bg-[#C9D6CB] last:before:hidden"
              >
                <span aria-hidden="true" className={`absolute left-0 top-[5px] h-2.5 w-2.5 rounded-full border-[1.5px] border-bosque-700 ${i === 0 ? 'bg-bosque-700' : 'bg-liquen'}`} />
                <span>{parada.nombre}</span>
                <span className="shrink-0 text-[13px] text-[#5B6A61]">{distanciaTexto(t, preparada?.avanceParada.get(parada.id) ?? 0, i18n.language)}</span>
              </li>
            ))}
          </ol>
          <div className="fixed inset-x-0 bottom-0 z-20 bg-linear-to-t from-liquen from-70% to-transparent px-5 pb-[calc(20px+env(safe-area-inset-bottom))] pt-6 lg:left-auto lg:right-0 lg:w-[440px] lg:px-10">
            <Boton icono={Play} className="w-full" onClick={comenzar}>{conAvance ? t('app.rutas.continuar') : t('app.rutas.comenzar')}</Boton>
            <p className="mt-2 text-center text-[12.5px] text-[#5B6A61]">{t('app.rutas.notaComenzar')}</p>
          </div>
        </div>
      </div>
    );
  }

  const { lectura } = recorrido;
  const proxima = recorrido.proxima && !recorrido.visitadas.has(recorrido.proxima.id) ? recorrido.proxima : siguiente ?? null;
  const distancia = lectura && proxima && lectura.proxima?.id === proxima.id && lectura.distanciaProximaM !== null
    ? { metros: lectura.distanciaProximaM, porSendero: !lectura.estado.fueraDeRuta }
    : null;
  const sonando = narracion.estado === 'sonando' || narracion.estado === 'pausada';
  const ultimaEscuchada = recorrido.llegada?.parada ?? null;

  return (
    <div className="fixed inset-0">
      <MapaRuta
        preparada={preparada}
        avanceM={recorrido.avance.avanceM}
        visitadas={recorrido.visitadas}
        proximaId={proxima?.id ?? null}
        posicion={recorrido.gps.posicion}
        fueraDeRuta={recorrido.avance.fueraDeRuta}
        margen={[70, verResumen ? 250 : 200]}
        className="h-full w-full"
      />
      <p className="sr-only" role="status">{aviso}</p>
      <div className="pointer-events-none absolute inset-x-0 top-0 z-1000 px-4 pt-[calc(env(safe-area-inset-top)+16px)]">
        <div className="pointer-events-auto mx-auto flex h-11 max-w-xl items-center justify-between gap-3 rounded-full bg-white/95 pl-4 pr-1 shadow-[0_2px_10px_rgba(22,58,42,0.12)]">
          <p className="truncate text-sm font-bold">{t('app.rutas.guia.progreso', { visitadas: recorrido.visitadas.size, total })}</p>
          <button type="button" onClick={terminar} className="mov-control h-9 shrink-0 rounded-full px-3 text-[13.5px] text-[#5B6A61] hover:bg-liquen focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-bosque-700">{t('app.rutas.guia.terminar')}</button>
        </div>
      </div>
      <div ref={tituloResumen} className="pointer-events-none absolute inset-x-0 bottom-0 z-1000">
        <div className="mx-auto max-w-xl">
          {verResumen ? (
            <ResumenRuta ruta={ruta} escuchadas={recorrido.visitadas.size} minutos={Math.round((Date.now() - recorrido.inicio) / 60000)} onSalir={terminar} />
          ) : (
            <TarjetaGuia
              ruta={ruta}
              visitadas={recorrido.visitadas}
              proxima={proxima}
              distancia={distancia}
              fueraDeRutaM={recorrido.avance.fueraDeRuta && lectura ? Math.round(lectura.distanciaAlTrazadoM) : null}
              estadoGps={recorrido.gps.estado}
              pantalla={pantalla}
              escuchando={sonando && ultimaEscuchada && paradaAbierta === null ? {
                parada: ultimaEscuchada, estado: narracion.estado, pausar: narracion.pausar, continuar: narracion.continuar, abrir: () => setParadaAbierta(ultimaEscuchada.id),
              } : null}
              onEscuchar={recorrido.escuchar}
            />
          )}
        </div>
      </div>
      <HojaParada
        parada={abierta}
        numero={abierta ? numeroDe(abierta.id) : 0}
        total={total}
        siguiente={despuesDeAbierta ? numeroDe(despuesDeAbierta.id) : null}
        narracion={narracion}
        onCerrar={() => setParadaAbierta(null)}
      />
    </div>
  );
}
