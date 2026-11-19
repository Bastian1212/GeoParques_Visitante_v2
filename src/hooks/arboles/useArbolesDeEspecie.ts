import { useEffect, useState } from 'react';
import type { Tree } from '../../types';

type ObtenerArboles = (id: string) => Promise<Tree[] | undefined>;
interface Resultado { id: string; arboles: Tree[]; error: boolean }

export default function useArbolesDeEspecie(id: string, obtener: ObtenerArboles) {
  const [resultado, setResultado] = useState<Resultado | null>(null);
  const [intento, setIntento] = useState(0);

  useEffect(() => {
    let vigente = true;
    setResultado(null);
    if (!id) return;
    void obtener(id).then((arboles) => {
      if (vigente) setResultado({
        id,
        arboles: arboles?.filter(arbol => arbol.treeCard.toLowerCase() === id) ?? [],
        error: arboles === undefined,
      });
    }).catch(() => {
      if (vigente) setResultado({ id, arboles: [], error: true });
    });
    // La URL puede cambiar o quitar la selección antes de que responda el servidor.
    return () => { vigente = false; };
  }, [id, obtener, intento]);

  const actual = resultado?.id === id ? resultado : null;
  return {
    arboles: actual?.arboles ?? [],
    cargando: Boolean(id && !actual),
    error: actual?.error ?? false,
    reintentar: () => setIntento(valor => valor + 1),
  };
}
