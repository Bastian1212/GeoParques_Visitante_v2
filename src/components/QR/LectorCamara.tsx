import { useCallback, useEffect, useRef } from 'react';
import { Scanner, setZXingModuleOverrides, type IDetectedBarcode, type IScannerError } from '@yudiel/react-qr-scanner';
import urlDecodificadorQr from 'zxing-wasm/reader/zxing_reader.wasm?url';
import { protegerSesionVideo } from '../../helpers/qr/sesionVideo';
import { errorDeEscaner } from '../../helpers/qr/validarQr';

// Por defecto el decodificador WebAssembly se descarga de fastly.jsdelivr.net. Se sirve desde la
// propia app: no depende de un CDN externo, no expone la IP del visitante y funciona sin conexión.
setZXingModuleOverrides({
  locateFile: (ruta: string, prefijo: string) => (ruta.endsWith('.wasm') ? urlDecodificadorQr : prefijo + ruta),
});

interface PropsLectorCamara {
  alResultado: (texto: string) => void;
  alError: (error: Error) => void;
  alEstarLista: (pista: MediaStreamTrack) => void;
}

const RESTRICCIONES_CAMARA: MediaTrackConstraints = {
  facingMode: { ideal: 'environment' },
  width: { ideal: 1280 },
  height: { ideal: 720 },
};

// La pantalla dibuja su propio visor y linterna; se apagan los controles integrados del lector.
const SIN_CONTROLES = { finder: false, torch: false, onOff: false, zoom: false } as const;
const ESTILOS = {
  container: { width: '100%', height: '100%', padding: 0, overflow: 'hidden' },
  video: { width: '100%', height: '100%', objectFit: 'cover' },
} as const;

export default function LectorCamara({ alResultado, alError, alEstarLista }: PropsLectorCamara) {
  const contenedor = useRef<HTMLDivElement>(null);
  const vigente = useRef(true);
  const recibirCodigos = useCallback((codigos: IDetectedBarcode[]) => {
    const texto = codigos.find((codigo) => codigo.rawValue)?.rawValue;
    if (vigente.current && texto) alResultado(texto);
  }, [alResultado]);
  const recibirError = useCallback((error: IScannerError) => {
    if (vigente.current) alError(errorDeEscaner(error));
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
    <div ref={contenedor} aria-hidden="true" className="absolute inset-0">
      <Scanner
        onScan={recibirCodigos}
        onError={recibirError}
        constraints={RESTRICCIONES_CAMARA}
        formats={['qr_code']}
        retryDelay={200}
        startTimeoutMs={10000}
        sound={false}
        components={SIN_CONTROLES}
        styles={ESTILOS}
      />
    </div>
  );
}
