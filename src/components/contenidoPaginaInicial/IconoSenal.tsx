/**
 * Ícono de señal del bloque «Cerca de mí» (misma geometría que `Radio` de lucide). Se dibuja aquí
 * para nombrar sus arcos: el par cercano y el lejano se encienden en secuencia, al ritmo del
 * radar (`mov-senal-*` en estilos.css). Con movimiento reducido queda quieto y opaco.
 * Es decorativo: el título del bloque ya dice de qué se trata.
 */
export default function IconoSenal({ tamano = 24, className = '' }: { tamano?: number; className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg" width={tamano} height={tamano} viewBox="0 0 24 24"
      fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"
      aria-hidden="true" focusable="false" className={className}
    >
      <path className="mov-senal-cerca" d="M16.247 7.761a6 6 0 0 1 0 8.478" />
      <path className="mov-senal-lejos" d="M19.075 4.933a10 10 0 0 1 0 14.134" />
      <path className="mov-senal-lejos" d="M4.925 19.067a10 10 0 0 1 0-14.134" />
      <path className="mov-senal-cerca" d="M7.753 16.239a6 6 0 0 1 0-8.478" />
      <circle cx="12" cy="12" r="2" />
    </svg>
  );
}
