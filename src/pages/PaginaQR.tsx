import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import useSistemaTrack from '../hooks/sistemaTrack/useSistemaTrack';
import LectorCamara from '../components/QR/LectorCamara';
import { Boton, CapsulaVidrio } from '../components/ui/index.js';
import { Camera, Flashlight } from '../components/ui/iconos.js';
import { obtenerRutaQr, clasificarErrorCamara, esErrorLectura } from '../helpers/qr/validarQr';

type EstadoCamara = 'buscando' | 'activa' | 'sin-permiso' | 'no-disponible' | 'error' | 'insegura' | 'pausada';
type CapacidadesLinterna = MediaTrackCapabilities & { torch?: boolean };
type RestriccionLinterna = MediaTrackConstraintSet & { torch: boolean };

export default function PaginaQR() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { setQRActivate } = useSistemaTrack();
  const [estado, setEstado] = useState<EstadoCamara>(() => {
    if (!window.isSecureContext) return 'insegura';
    if (!navigator.mediaDevices?.getUserMedia) return 'no-disponible';
    return document.hidden ? 'pausada' : 'buscando';
  });
  const [intento, setIntento] = useState(0);
  const [qrInvalido, setQrInvalido] = useState(false);
  const [puedeLinterna, setPuedeLinterna] = useState(false);
  const [linterna, setLinterna] = useState(false);
  const [errorLinterna, setErrorLinterna] = useState(false);
  const [cambiandoLinterna, setCambiandoLinterna] = useState(false);
  const pistaRef = useRef<MediaStreamTrack | null>(null);
  const navegandoRef = useRef(false);
  const camaraMontada = estado === 'buscando' || estado === 'activa';

  useEffect(() => {
    if (!window.isSecureContext) setEstado('insegura');
    else if (!navigator.mediaDevices?.getUserMedia) setEstado('no-disponible');
    const alOcultar = () => {
      if (document.hidden) {
        pistaRef.current?.stop();
        pistaRef.current = null;
        setLinterna(false);
        setPuedeLinterna(false);
        setEstado('pausada');
      }
    };
    document.addEventListener('visibilitychange', alOcultar);
    return () => {
      document.removeEventListener('visibilitychange', alOcultar);
      pistaRef.current?.stop();
      pistaRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (estado !== 'buscando') return undefined;
    const temporizador = window.setTimeout(() => setEstado('error'), 20000);
    return () => window.clearTimeout(temporizador);
  }, [estado, intento]);

  const alEstarLista = useCallback((pista: MediaStreamTrack) => {
    if (pistaRef.current !== pista) {
      pista.addEventListener('ended', () => {
        if (pistaRef.current !== pista) return;
        pistaRef.current = null;
        setPuedeLinterna(false);
        setLinterna(false);
        setEstado('error');
      }, { once: true });
    }
    pistaRef.current = pista;
    const capacidades = typeof pista.getCapabilities === 'function' ? pista.getCapabilities() as CapacidadesLinterna : {};
    setPuedeLinterna(capacidades.torch === true);
    setEstado('activa');
  }, []);

  const alError = useCallback((error: Error) => {
    if (esErrorLectura(error)) return;
    setEstado(clasificarErrorCamara(error));
    setLinterna(false);
    setPuedeLinterna(false);
  }, []);

  const alResultado = useCallback((texto: string) => {
    if (navegandoRef.current) return;
    const ruta = obtenerRutaQr(texto, window.location.host, import.meta.env.VITE_QR_ALLOWED_HOSTS || '');
    if (!ruta) {
      setQrInvalido(true);
      return;
    }
    navegandoRef.current = true;
    pistaRef.current?.stop();
    setQRActivate(true);
    navigate(ruta);
  }, [navigate, setQRActivate]);

  function reintentar() {
    if (!window.isSecureContext) { setEstado('insegura'); return; }
    if (!navigator.mediaDevices?.getUserMedia) { setEstado('no-disponible'); return; }
    pistaRef.current?.stop();
    pistaRef.current = null;
    setPuedeLinterna(false);
    setLinterna(false);
    setErrorLinterna(false);
    setCambiandoLinterna(false);
    setQrInvalido(false);
    setIntento((actual) => actual + 1);
    setEstado('buscando');
  }

  async function cambiarLinterna() {
    const pista = pistaRef.current;
    if (!pista || cambiandoLinterna) return;
    const siguiente = !linterna;
    setCambiandoLinterna(true);
    setErrorLinterna(false);
    try {
      await pista.applyConstraints({ advanced: [{ torch: siguiente } as RestriccionLinterna] });
      if (pistaRef.current === pista && pista.readyState === 'live') setLinterna(siguiente);
    } catch {
      if (pistaRef.current === pista) setErrorLinterna(true);
    } finally {
      if (pistaRef.current === pista) setCambiandoLinterna(false);
    }
  }

  const claveEstado: Partial<Record<EstadoCamara, string>> = {
    buscando: 'app.general.cargando',
    'sin-permiso': 'app.escanear.camaraBloqueada',
    'no-disponible': 'app.escanear.camaraNoDisponible',
    error: 'app.escanear.camaraError',
    insegura: 'app.escanear.conexionSegura',
    pausada: 'app.escanear.sinCamara',
  };

  const textoEstado = claveEstado[estado];

  return (
    <section className="relative isolate flex min-h-screen min-h-[100svh] flex-col items-center overflow-hidden bg-bosque-900 px-5 pb-[calc(116px+env(safe-area-inset-bottom))] pt-[calc(24px+env(safe-area-inset-top))] text-white" aria-labelledby="titulo-escaner">
      {camaraMontada && <LectorCamara key={intento} alResultado={alResultado} alError={alError} alEstarLista={alEstarLista} />}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/60 via-transparent to-black/80" />
      <div className="absolute right-5 top-[calc(24px+env(safe-area-inset-top))] z-20">
        {puedeLinterna && estado === 'activa' && <Boton variante="vidrio" soloIcono icono={Flashlight} aria-label={t(linterna ? 'app.escanear.apagarLinterna' : 'app.escanear.linterna')} aria-pressed={linterna} disabled={cambiandoLinterna} onClick={cambiarLinterna} className="vidrio-oscuro" />}
      </div>
      <div className="relative z-10 flex w-full max-w-md flex-1 flex-col items-center justify-center py-3">
        <div aria-hidden="true" className="relative h-[248px] w-[248px] shrink-0 rounded-[28px] shadow-[0_0_0_100vmax_rgba(0,0,0,0.30)]">
          <span className="absolute left-0 top-0 h-10 w-10 rounded-tl-[28px] border-l-4 border-t-4 border-white" /><span className="absolute right-0 top-0 h-10 w-10 rounded-tr-[28px] border-r-4 border-t-4 border-white" /><span className="absolute bottom-0 left-0 h-10 w-10 rounded-bl-[28px] border-b-4 border-l-4 border-white" /><span className="absolute bottom-0 right-0 h-10 w-10 rounded-br-[28px] border-b-4 border-r-4 border-white" />
          {estado !== 'activa' && <Camera size={48} className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-white/70" />}
        </div>
        <h1 id="titulo-escaner" className="mov-panel relative mt-8 max-w-xs text-center font-display text-[42px] font-bold leading-none [font-stretch:75%]">{t('app.escanear.titulo')}</h1>
        <p className="mov-panel relative mt-3 max-w-xs text-center text-sm leading-relaxed text-white/90">{t('app.escanear.texto')}</p>
        <div className="mov-feedback relative mt-4 w-full text-center text-sm leading-relaxed" aria-live="polite" aria-atomic="true">
          {textoEstado && <p role={estado === 'buscando' ? 'status' : 'alert'}>{t(textoEstado)}</p>}
          {qrInvalido && <p className="mt-2 rounded-2xl bg-copihue-suave p-3 text-copihue">{t('app.escanear.qrInvalido')}</p>}
          {errorLinterna && <p className="mt-2">{t('app.escanear.linternaError')}</p>}
        </div>
      </div>
      <CapsulaVidrio className="mov-panel relative z-10 flex w-full max-w-md flex-wrap items-center justify-center gap-2 px-4 py-3">
        <p className="text-sm">{t('app.escanear.sinCamara')}</p>
        <Boton variante="secundario" onClick={reintentar} disabled={estado === 'buscando'} className="!bg-white !text-bosque-900">{t('app.escanear.permitir')}</Boton>
      </CapsulaVidrio>
    </section>
  );
}
