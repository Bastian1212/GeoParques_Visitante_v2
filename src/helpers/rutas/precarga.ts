// Descarga por adelantado los audios que vienen, para que suenen al llegar aunque falle la señal.
// Solo guarda los pedidos y el que está en uso; el resto se suelta para no llenar la memoria.

export interface DependenciasPrecarga {
  descargar: (url: string, señal: AbortSignal) => Promise<Blob>;
  crearUrl: (blob: Blob) => string;
  soltarUrl: (url: string) => void;
}

interface Entrada { control: AbortController; local: string | null }

export function crearPrecarga({ descargar, crearUrl, soltarUrl }: DependenciasPrecarga) {
  const entradas = new Map<string, Entrada>();
  let enUso: string | null = null;

  const soltar = (url: string) => {
    const entrada = entradas.get(url);
    if (!entrada) return;
    entradas.delete(url);
    entrada.control.abort();
    if (entrada.local) soltarUrl(entrada.local);
  };

  return {
    /** Deja descargando o descargados solo estos audios (y el que suena). */
    pedir(urls: readonly string[]) {
      for (const url of [...entradas.keys()]) if (!urls.includes(url) && url !== enUso) soltar(url);
      for (const url of urls) {
        if (entradas.has(url)) continue;
        const entrada: Entrada = { control: new AbortController(), local: null };
        entradas.set(url, entrada);
        descargar(url, entrada.control.signal).then(
          (blob) => { if (entradas.get(url) === entrada) entrada.local = crearUrl(blob); },
          // Adelantar es opcional: al llegar se intenta directo y, si no, lee la voz del teléfono.
          () => { if (entradas.get(url) === entrada) entradas.delete(url); },
        );
      }
    },
    /** Dirección para reproducir: la copia ya descargada o la original. */
    usar(url: string): string {
      enUso = url;
      return entradas.get(url)?.local ?? url;
    },
    vaciar() {
      enUso = null;
      for (const url of [...entradas.keys()]) soltar(url);
    },
  };
}
export type Precarga = ReturnType<typeof crearPrecarga>;
