import { useState, useEffect, useCallback, createContext, type PropsWithChildren } from 'react';
import clienteAxiosBackVisitante from '../../config/clienteAxiosBackVisitante';
import Geoposicion from '../../helpers/GeoPosicion';
import Cookies from 'js-cookie';
import { v4 as uuidv4 } from 'uuid';
import TrackInfoDisAndNav from '../../helpers/TrackInfoDisAndNav';
import { esEntradaDirectaAFicha } from '../../helpers/qr/validarQr';

function useSistemaTrackValue() {
  // Se evalúa solo en la carga inicial; postTackQR lo apaga tras registrar, así navegar dentro de la app no suma escaneos.
  const [QRActivate, setQRActivate] = useState(() => esEntradaDirectaAFicha(window.location.pathname));
  const [usuario, setUsuario] = useState('Anonimo');
  const getOrCreateUserId = useCallback(async (consentimientoExplicito = false) => {
    const anterior = Cookies.get('userId');
    // La marca de encuesta completada también existe cuando se rechazaron las cookies.
    const consentimientoGuardado = Boolean(anterior && anterior !== 'Anonimo')
      && (Cookies.get('encuestaInicialActivate') === 'true' || Cookies.get('desactivarEncuestaTemporal') === 'true');
    const consentido = consentimientoExplicito || consentimientoGuardado;
    const id = consentido ? (anterior && anterior !== 'Anonimo' ? anterior : uuidv4()) : 'Anonimo';
    if (id !== 'Anonimo') Cookies.set('userId', id, { expires: 360, sameSite: 'Lax' });
    setUsuario(id);
    return id;
  }, []);

  useEffect(() => {
    let vigente = true;
    void getOrCreateUserId().then(async (id) => {
      if (!vigente) return;
      try {
        await clienteAxiosBackVisitante.post('/seguimiento-ingreso', {
          idUsuario: id, posicionVisitante: null,
          navegador: TrackInfoDisAndNav.getBrowserInfo(), os: TrackInfoDisAndNav.getOSInfo(),
          dispositivo: TrackInfoDisAndNav.getDeviceInfo(), ip: null,
        });
      } catch { /* El seguimiento no debe impedir la visita ni registrar datos personales. */ }
    });
    return () => { vigente = false; };
  }, [getOrCreateUserId]);

  const registrarVista = useCallback(async (fuente: string, tipoHito: string, ficha: unknown) => {
    try {
      await clienteAxiosBackVisitante.post('/track-sistema/', {
        origen: 'Geoparques', fuente,
        contenido: { idUsuario: usuario, tipoHito, ficha, geometry: await Geoposicion.obtenerPosicionFormateada() },
      });
    } catch { /* Fallar analítica no bloquea las fichas. */ }
  }, [usuario]);
  const postTackVistaEspecies = useCallback((ficha: unknown) => registrarVista('Geoparques_ListaEspecies', 'Ficha_Arbol', ficha), [registrarVista]);
  const postTackProximidadMapa = useCallback((tipo: string, ficha: unknown) => registrarVista('Geoparques_Proximidad', tipo, ficha), [registrarVista]);
  const postTackQR = useCallback(async (tipo: string, ficha: unknown) => {
    await registrarVista('Geoparques_QR', tipo, ficha);
    setQRActivate(false);
  }, [registrarVista]);
  return { usuario, setUsuario, QRActivate, setQRActivate, getOrCreateUserId, postTackVistaEspecies, postTackProximidadMapa, postTackQR };
}
const SistemaTrackContext = createContext<ReturnType<typeof useSistemaTrackValue> | null>(null);
export function SistemaTrackProvider({ children }: PropsWithChildren) {
  const value = useSistemaTrackValue();
  return <SistemaTrackContext.Provider value={value}>{children}</SistemaTrackContext.Provider>;
}
export default SistemaTrackContext;
