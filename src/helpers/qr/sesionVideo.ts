function streamDeVideo(video: HTMLVideoElement): MediaStream | null {
  const objeto = video.srcObject;
  return objeto && 'getTracks' in objeto && typeof objeto.getTracks === 'function' ? objeto : null;
}

export function detenerVideo(video: HTMLVideoElement): void {
  const stream = streamDeVideo(video);
  stream?.getTracks().forEach((pista) => pista.stop());
  video.pause();
  video.srcObject = null;
}

/** Protege incluso el permiso que llega después de abandonar la pantalla. */
export function protegerSesionVideo(video: HTMLVideoElement, alEstarLista: (pista: MediaStreamTrack) => void): () => void {
  let cerrada = false;
  const revisar = () => {
    if (cerrada) {
      detenerVideo(video);
      return;
    }
    const pista = streamDeVideo(video)?.getVideoTracks()[0];
    if (pista) alEstarLista(pista);
  };
  // Se mantienen en el elemento separado del DOM hasta que su stream tardío se libere.
  // No quedan listeners globales ni temporizadores después del desmontaje.
  video.addEventListener('loadedmetadata', revisar);
  video.addEventListener('loadeddata', revisar);
  video.addEventListener('playing', revisar);
  revisar();
  return () => {
    cerrada = true;
    detenerVideo(video);
  };
}
