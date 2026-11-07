import { useCallback, useEffect, useRef } from 'react';
import { Scanner } from '@yudiel/react-qr-scanner';
import { protegerSesionVideo } from '../../helpers/qr/sesionVideo';

interface PropsLectorCamara {
  alResultado: (texto: string) => void;
  alError: (error: Error) => void;
  alEstarLista: (pista: MediaStreamTrack) => void;
}

const OPCIONES_CAMARA = {
  constraints: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 720 } },
  delayBetweenScanSuccess: 1200,
  delayBetweenScanAttempts: 200,
  tryPlayVideoTimeout: 10000,
};

export default function LectorCamara({ alResultado, alError, alEstarLista }: PropsLectorCamara) {
  const contenedor = useRef<HTMLDivElement>(null);
  const vigente = useRef(true);
  const recibirResultado = useCallback((texto: string) => {
    if (vigente.current) alResultado(texto);
  }, [alResultado]);
  const recibirError = useCallback((error: Error) => {
    if (vigente.current) alError(error);
  }, [alError]);
  useEffect(() => {
    vigente.current = true;
    const video = contenedor.current?.querySelector('video');
    const cerrar = video ? protegerSesionVideo(video, alEstarLista) : undefined;
    return () => {
      vigente.current = false;
      cerrar?.();
    };
  }, [alEstarLista]);

  return (
    <div ref={contenedor} aria-hidden="true" className="absolute inset-0 [&>div>div]:hidden [&>div>svg]:hidden">
      <Scanner
        enabled
        onResult={recibirResultado}
        onError={recibirError}
        options={OPCIONES_CAMARA}
        components={{ audio: false, torch: false, tracker: false, count: false, onOff: false }}
        styles={{ container: { width: '100%', height: '100%', padding: 0, overflow: 'hidden' }, video: { width: '100%', height: '100%', objectFit: 'cover' } }}
      />
    </div>
  );
}
